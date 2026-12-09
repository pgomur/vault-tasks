import { type Bytes, concatBytes, randomBytes, toBase64 } from './bytes'
import { gzipStream, measurePlain } from './compress'
import { CHUNK_SIZE, FORMAT_VERSION, KEY_LENGTH, LABELS } from './constants'
import { frame } from './frame'
import { encodeHeader } from './header'
import type { KeySlotV2 } from './header-schema'
import { deriveSecret, type KdfParams } from './kdf'
import { hkdfAesKey, hkdfMacKey, importAesKey, wrapKey } from './keys'
import { type RecoveryPublic, sealToRecoveryV2 } from './recovery-v2'
import { encryptStream } from './stream'

export const VTSK_MIME = 'application/x-vtsk'
const LABEL = LABELS[FORMAT_VERSION]

export interface SealOptions {
  password: string
  kdf: KdfParams
  recoveryKey: RecoveryPublic | null
  onKeyReady?: () => void
  onWritten?: () => void
}

export interface SealCheck {
  dek: Bytes
  digest: Bytes
  passwordKek: CryptoKey
}

export interface Sealed {
  file: Blob
  check: SealCheck
}

async function recoverySlot(recipient: RecoveryPublic, dek: Bytes): Promise<KeySlotV2> {
  const { ephemeral, cipherText, kek } = await sealToRecoveryV2(recipient)
  return {
    kind: 'recovery',
    epk: toBase64(ephemeral),
    kem: toBase64(cipherText),
    wrap: toBase64(await wrapKey(kek, dek, LABEL.wrapRecovery)),
  }
}

async function passwordSlot(options: SealOptions, dek: Bytes): Promise<{ slot: KeySlotV2; kek: CryptoKey }> {
  const salt = randomBytes(16)
  const secret = await deriveSecret(options.password, salt, options.kdf)
  const kek = await importAesKey(secret, ['encrypt', 'decrypt'])
  secret.fill(0)
  const wrap = toBase64(await wrapKey(kek, dek, LABEL.wrapPassword))
  return { slot: { kind: 'password', salt: toBase64(salt), ...options.kdf, wrap }, kek }
}

export interface SealedStream {
  head: Bytes
  body: ReadableStream<Uint8Array>
  check: SealCheck
}

async function sealedBody(
  plain: Blob,
  dek: Bytes,
  salt: Bytes,
  compressed: number,
): Promise<ReadableStream<Uint8Array>> {
  const key = await hkdfAesKey(dek, salt, LABEL.payload)
  return frame(gzipStream(plain), compressed).pipeThrough(encryptStream(key))
}

export async function sealVaultStream(plain: Blob, options: SealOptions): Promise<SealedStream> {
  const dek = randomBytes(KEY_LENGTH)
  const salt = randomBytes(KEY_LENGTH)
  const password = await passwordSlot(options, dek)
  options.onKeyReady?.()
  const keys = [password.slot]
  if (options.recoveryKey !== null) {
    keys.push(await recoverySlot(options.recoveryKey, dek))
  }
  const signed = encodeHeader({ v: FORMAT_VERSION, chunk: CHUNK_SIZE, salt: toBase64(salt), keys })
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', await hkdfMacKey(dek, LABEL.header), signed))
  const { compressed, digest } = await measurePlain(plain)
  return {
    head: concatBytes([signed, mac]),
    body: await sealedBody(plain, dek, salt, compressed),
    check: { dek, digest, passwordKek: password.kek },
  }
}

export async function sealVault(plain: Blob, options: SealOptions): Promise<Sealed> {
  const sealed = await sealVaultStream(plain, options)
  const body = await new Response(sealed.body).blob()
  return { file: new Blob([sealed.head, body], { type: VTSK_MIME }), check: sealed.check }
}
