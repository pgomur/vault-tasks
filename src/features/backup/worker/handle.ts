import { VaultError } from '../vtsk/errors'
import { readHeader } from '../vtsk/header'
import { calibrateKdf, type KdfParams } from '../vtsk/kdf'
import { openBody, unlockWithPassword, unlockWithRecovery } from '../vtsk/open'
import { type SealOptions, sealVault } from '../vtsk/seal'
import { sealToFile } from '../vtsk/seal-file'
import { verifySealed } from '../vtsk/verify'
import type { OpenRequest, SealRequest, VaultStep, WorkerRequest, WorkerResponse } from './protocol'

type Reply = (response: WorkerResponse) => void

function sealOptions(request: SealRequest, kdf: KdfParams, step: (value: VaultStep) => void): SealOptions {
  const recoveryKey =
    request.recoveryKey === null
      ? null
      : { ec: new Uint8Array(request.recoveryKey.ec), kem: new Uint8Array(request.recoveryKey.kem) }
  return {
    password: request.password,
    kdf,
    recoveryKey,
    onKeyReady: () => {
      step('encrypt')
    },
    onWritten: () => {
      step('verify')
    },
  }
}

async function seal(request: SealRequest, step: (value: VaultStep) => void): Promise<Blob | null> {
  step('key')
  const options = sealOptions(request, await calibrateKdf(), step)
  if (request.target !== null) {
    await sealToFile(request.target, request.plain, options)
    return null
  }
  const sealed = await sealVault(request.plain, options)
  step('verify')
  await verifySealed(sealed.file, sealed.check)
  return sealed.file
}

async function open(request: OpenRequest, step: (value: VaultStep) => void): Promise<Blob> {
  step('key')
  const parsed = await readHeader(request.file)
  const dek =
    request.secret.kind === 'password'
      ? await unlockWithPassword(parsed, request.secret.value)
      : await unlockWithRecovery(parsed, request.secret.value)
  step('decrypt')
  return openBody(request.file, parsed, dek)
}

export async function handleRequest(request: WorkerRequest, reply: Reply): Promise<void> {
  const step = (value: VaultStep): void => {
    reply({ id: request.id, type: 'step', step: value })
  }
  try {
    const blob = request.op === 'seal' ? await seal(request, step) : await open(request, step)
    reply({ id: request.id, type: 'done', blob })
  } catch (error) {
    reply({ id: request.id, type: 'error', code: error instanceof VaultError ? error.code : 'corrupt' })
  }
}
