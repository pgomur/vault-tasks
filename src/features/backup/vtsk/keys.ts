import type { Bytes } from './bytes'
import { KEY_LENGTH } from './constants'
import { VaultError } from './errors'

const ZERO_NONCE = new Uint8Array(12)

export function importAesKey(raw: Bytes, usages: readonly KeyUsage[]): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, [...usages])
}

function hkdfBase(ikm: Bytes): Promise<CryptoKey> {
  return crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveKey', 'deriveBits'])
}

export async function hkdfAesKey(ikm: Bytes, salt: Bytes, info: Bytes): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt, info },
    await hkdfBase(ikm),
    { name: 'AES-GCM', length: KEY_LENGTH * 8 },
    false,
    ['encrypt', 'decrypt'],
  )
}

export async function hkdfMacKey(ikm: Bytes, info: Bytes): Promise<CryptoKey> {
  return crypto.subtle.deriveKey(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info },
    await hkdfBase(ikm),
    { name: 'HMAC', hash: 'SHA-256', length: 256 },
    false,
    ['sign', 'verify'],
  )
}

export async function wrapKey(kek: CryptoKey, dek: Bytes, label: Bytes): Promise<Bytes> {
  const sealed = await crypto.subtle.encrypt({ name: 'AES-GCM', iv: ZERO_NONCE, additionalData: label }, kek, dek)
  return new Uint8Array(sealed)
}

export async function unwrapKey(kek: CryptoKey, wrapped: Bytes, label: Bytes): Promise<Bytes> {
  try {
    const opened = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: ZERO_NONCE, additionalData: label }, kek, wrapped)
    return new Uint8Array(opened)
  } catch {
    throw new VaultError('wrong-secret')
  }
}

export async function sha256(data: Bytes): Promise<Bytes> {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', data))
}
