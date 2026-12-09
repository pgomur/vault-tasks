import { argon2id } from 'hash-wasm'
import type { Bytes } from './bytes'
import { KDF_CEILING, KDF_FLOOR, KDF_MAX_ITERATIONS, KDF_TARGET_MS, KEY_LENGTH } from './constants'
import { VaultError } from './errors'

export interface KdfParams {
  m: number
  t: number
  p: number
}

export function isKdfAllowed(params: KdfParams): boolean {
  return (
    params.m >= 8 * params.p &&
    params.m <= KDF_CEILING.m &&
    params.t >= 1 &&
    params.t <= KDF_CEILING.t &&
    params.p >= 1 &&
    params.p <= KDF_CEILING.p
  )
}

export async function deriveSecret(password: string, salt: Bytes, params: KdfParams): Promise<Bytes> {
  if (!isKdfAllowed(params)) {
    throw new VaultError('unsupported')
  }
  const output = await argon2id({
    password: password.normalize('NFC'),
    salt,
    parallelism: params.p,
    iterations: params.t,
    memorySize: params.m,
    hashLength: KEY_LENGTH,
    outputType: 'binary',
  })
  return new Uint8Array(output)
}

export function iterationsFor(elapsedMs: number): number {
  const wanted = Math.ceil(KDF_TARGET_MS / Math.max(elapsedMs, 1))
  return Math.min(Math.max(wanted, KDF_FLOOR.t), KDF_MAX_ITERATIONS)
}

export async function calibrateKdf(now: () => number = () => performance.now()): Promise<KdfParams> {
  const probe = { m: KDF_FLOOR.m, t: 1, p: KDF_FLOOR.p }
  const start = now()
  await deriveSecret('calibration', new Uint8Array(16), probe)
  return { ...probe, t: iterationsFor(now() - start) }
}
