import { createPolicy } from '@/lib/trusted-types'
import { VaultError } from '../vtsk/errors'
import type { OpenRequest, SealRequest, VaultSecret, VaultStep, WorkerResponse } from './protocol'

type OnStep = (step: VaultStep) => void

interface Pending {
  resolve: (blob: Blob | null) => void
  reject: (error: VaultError) => void
  onStep: OnStep
}

const pending = new Map<number, Pending>()
let worker: Promise<Worker> | null = null
let nextId = 1

async function scriptUrl(): Promise<string> {
  const { default: workerUrl } = await import('./vault-worker?worker&url')
  const policy = createPolicy('vault-tasks-worker', {
    createScriptURL: (input) => {
      if (input !== workerUrl) {
        throw new TypeError(`Worker URL not allowed: ${input}`)
      }
      return input
    },
  })
  return policy === undefined ? workerUrl : policy.createScriptURL(workerUrl)
}

function onMessage(event: MessageEvent<WorkerResponse>): void {
  const response = event.data
  const entry = pending.get(response.id)
  if (entry === undefined) {
    return
  }
  if (response.type === 'step') {
    entry.onStep(response.step)
    return
  }
  pending.delete(response.id)
  if (response.type === 'done') {
    entry.resolve(response.blob)
  } else {
    entry.reject(new VaultError(response.code))
  }
}

function onCrash(this: Worker): void {
  this.terminate()
  worker = null
  for (const entry of pending.values()) {
    entry.reject(new VaultError('corrupt'))
  }
  pending.clear()
}

async function startWorker(): Promise<Worker> {
  const started = new Worker(await scriptUrl(), { type: 'module', name: 'vault' })
  started.addEventListener('message', onMessage)
  started.addEventListener('error', onCrash)
  return started
}

function getWorker(): Promise<Worker> {
  worker ??= startWorker().catch((error: unknown) => {
    worker = null
    throw error
  })
  return worker
}

type RequestBody = Omit<SealRequest, 'id'> | Omit<OpenRequest, 'id'>

async function run(body: RequestBody, onStep: OnStep): Promise<Blob | null> {
  const target = await getWorker()
  const id = nextId
  nextId += 1
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject, onStep })
    target.postMessage({ ...body, id }, [])
  })
}

export type SealJob = Omit<SealRequest, 'id' | 'op'>

export function sealInWorker(job: SealJob, onStep: OnStep): Promise<Blob | null> {
  return run({ op: 'seal', ...job }, onStep)
}

export async function openInWorker(file: Blob, secret: VaultSecret, onStep: OnStep): Promise<Blob> {
  const opened = await run({ op: 'open', file, secret }, onStep)
  if (opened === null) {
    throw new VaultError('corrupt')
  }
  return opened
}
