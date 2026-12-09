import type { KdfParams } from './kdf'
import { readHeader } from './header'
import { openBody, unlockWithPassword, unlockWithRecovery } from './open'
import { type Sealed, sealVault } from './seal'
import type { Bytes } from './bytes'
import type { RecoveryPublic } from './recovery-v2'

export const FAST_KDF: KdfParams = { m: 256, t: 1, p: 1 }

export function sealFast(plain: Blob, password: string, recoveryKey: RecoveryPublic | null = null): Promise<Sealed> {
  return sealVault(plain, { password, kdf: FAST_KDF, recoveryKey })
}

export async function openWithPassword(file: Blob, password: string): Promise<Bytes> {
  const parsed = await readHeader(file)
  const dek = await unlockWithPassword(parsed, password)
  return new Uint8Array(await (await openBody(file, parsed, dek)).arrayBuffer())
}

export async function openWithCode(file: Blob, code: string): Promise<Bytes> {
  const parsed = await readHeader(file)
  const dek = await unlockWithRecovery(parsed, code)
  return new Uint8Array(await (await openBody(file, parsed, dek)).arrayBuffer())
}

export async function fileBytes(file: Blob): Promise<Bytes> {
  return new Uint8Array(await file.arrayBuffer())
}

export function pattern(length: number): Bytes {
  return Uint8Array.from({ length }, (_, index) => (index * 31 + 7) % 251)
}

export function flipByte(bytes: Uint8Array, index: number): void {
  const at = index < 0 ? bytes.length + index : index
  bytes.set([(bytes[at] ?? 0) ^ 1], at)
}
