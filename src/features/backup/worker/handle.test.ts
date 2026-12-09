import { describe, expect, it } from 'vitest'
import { readHeader } from '../vtsk/header'
import { createRecoverySeed } from '../vtsk/recovery-v2'
import { encodeRecoveryCode } from '../vtsk/recovery-code'
import { handleRequest } from './handle'
import type { WorkerRequest, WorkerResponse } from './protocol'

async function call(request: WorkerRequest): Promise<WorkerResponse[]> {
  const responses: WorkerResponse[] = []
  await handleRequest(request, (response) => {
    responses.push(response)
  })
  return responses
}

function label(response: WorkerResponse): string {
  return response.type === 'step' ? response.step : response.type
}

function blobOf(responses: readonly WorkerResponse[]): Blob {
  const last = responses.at(-1)
  if (last?.type !== 'done' || last.blob === null) {
    throw new Error(`Unexpected response ${JSON.stringify(last)}`)
  }
  return last.blob
}

describe('vault worker handler', () => {
  it('seals with calibrated Argon2id, verifies, and opens with password or recovery code', async () => {
    const { seed, publicKey } = await createRecoverySeed()
    const plain = new Blob(['tasks'])
    const sealed = await call({
      id: 1,
      op: 'seal',
      plain,
      password: 'pw',
      recoveryKey: { ec: publicKey.ec.slice().buffer, kem: publicKey.kem.slice().buffer },
      target: null,
    })
    expect(sealed.map((response) => label(response))).toEqual(['key', 'encrypt', 'verify', 'done'])
    const file = blobOf(sealed)
    const { header } = await readHeader(file)
    expect(header.keys[0]).toMatchObject({ kind: 'password', m: 262_144, p: 1 })
    const byPassword = await call({ id: 2, op: 'open', file, secret: { kind: 'password', value: 'pw' } })
    expect(await blobOf(byPassword).text()).toBe('tasks')
    const code = await encodeRecoveryCode(seed)
    const byCode = await call({ id: 3, op: 'open', file, secret: { kind: 'recovery', value: code } })
    expect(await blobOf(byCode).text()).toBe('tasks')
  }, 60_000)

  it('reports error codes instead of throwing', async () => {
    const responses = await call({ id: 4, op: 'open', file: new Blob(['x']), secret: { kind: 'password', value: '' } })
    expect(responses.at(-1)).toEqual({ id: 4, type: 'error', code: 'not-vtsk' })
  })
})
