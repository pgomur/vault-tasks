import { toBase64 } from './bytes'
import { CHUNK_SIZE, FORMAT_VERSION, KEY_LENGTH, MAC_LENGTH, TAG_LENGTH } from './constants'
import { framedLength } from './frame'
import { encodeHeader } from './header'
import type { KeySlotV2 } from './header-schema'
import type { KdfParams } from './kdf'

const EC_POINT = 97
const KEM_CIPHERTEXT = 1568
const WRAPPED = KEY_LENGTH + TAG_LENGTH

function filler(length: number): string {
  return toBase64(new Uint8Array(length))
}

export function headerLength(kdf: KdfParams, withRecovery: boolean): number {
  const keys: KeySlotV2[] = [{ kind: 'password', salt: filler(16), ...kdf, wrap: filler(WRAPPED) }]
  if (withRecovery) {
    keys.push({ kind: 'recovery', epk: filler(EC_POINT), kem: filler(KEM_CIPHERTEXT), wrap: filler(WRAPPED) })
  }
  return encodeHeader({ v: FORMAT_VERSION, chunk: CHUNK_SIZE, salt: filler(KEY_LENGTH), keys }).length + MAC_LENGTH
}

export function sealedSize(compressedBytes: number, header: number): number {
  const framed = framedLength(compressedBytes)
  const chunks = Math.max(1, Math.ceil(framed / CHUNK_SIZE))
  return header + framed + chunks * TAG_LENGTH
}
