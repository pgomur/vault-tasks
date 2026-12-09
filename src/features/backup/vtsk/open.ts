import { type Bytes, fromBase64 } from './bytes'
import { CHUNK_SIZE, LABELS } from './constants'
import { VaultError } from './errors'
import { unframeStream } from './frame'
import type { ParsedHeader } from './header'
import { deriveSecret } from './kdf'
import { hkdfAesKey, hkdfMacKey, importAesKey, unwrapKey } from './keys'
import { decodeRecoveryCode } from './recovery-code'
import { openRecoverySlots } from './recovery-slots'
import { decryptStream, limitStream } from './stream'

export async function verifyHeaderMac(parsed: ParsedHeader, dek: Bytes): Promise<void> {
  const key = await hkdfMacKey(dek, LABELS[parsed.header.v].header)
  if (!(await crypto.subtle.verify('HMAC', key, parsed.mac, parsed.signed))) {
    throw new VaultError('corrupt')
  }
}

export async function unlockWithPassword(parsed: ParsedHeader, password: string): Promise<Bytes> {
  const slot = parsed.header.keys.find((key) => key.kind === 'password')
  if (slot === undefined) {
    throw new VaultError('wrong-secret')
  }
  const secret = await deriveSecret(password, fromBase64(slot.salt), slot)
  const kek = await importAesKey(secret, ['decrypt'])
  secret.fill(0)
  const dek = await unwrapKey(kek, fromBase64(slot.wrap), LABELS[parsed.header.v].wrapPassword)
  await verifyHeaderMac(parsed, dek)
  return dek
}

export async function unlockWithRecovery(parsed: ParsedHeader, code: string): Promise<Bytes> {
  const secret = await decodeRecoveryCode(code)
  if (secret === null) {
    throw new VaultError('wrong-secret')
  }
  try {
    const dek = await openRecoverySlots(parsed.header, secret)
    await verifyHeaderMac(parsed, dek)
    return dek
  } catch {
    throw new VaultError('wrong-secret')
  } finally {
    secret.fill(0)
  }
}

export async function bodyStream(file: Blob, parsed: ParsedHeader, dek: Bytes): Promise<ReadableStream<Uint8Array>> {
  const { header } = parsed
  if (header.chunk !== CHUNK_SIZE) {
    throw new VaultError('unsupported')
  }
  const key = await hkdfAesKey(dek, fromBase64(header.salt), LABELS[header.v].payload)
  const decrypted = file.slice(parsed.bodyOffset).stream().pipeThrough(decryptStream(key))
  const compressed = header.v === 1 ? decrypted : decrypted.pipeThrough(unframeStream())
  return compressed.pipeThrough(new DecompressionStream('gzip')).pipeThrough(limitStream())
}

export async function asVaultError<T>(work: Promise<T>): Promise<T> {
  try {
    return await work
  } catch (error) {
    throw error instanceof VaultError ? error : new VaultError('corrupt')
  }
}

export async function openBody(file: Blob, parsed: ParsedHeader, dek: Bytes): Promise<Blob> {
  const stream = await bodyStream(file, parsed, dek)
  return asVaultError(new Response(stream).blob())
}
