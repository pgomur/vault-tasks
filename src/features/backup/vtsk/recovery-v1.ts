import { type Bytes, concatBytes, toBase64 } from './bytes'
import { LABELS } from './constants'
import { hkdfAesKey } from './keys'

const CURVE = { name: 'ECDH', namedCurve: 'P-256' } as const
const POINT_LENGTH = 65
const COORD_LENGTH = 32

function toBase64Url(bytes: Uint8Array): string {
  return toBase64(bytes).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}

function importPublic(raw: Bytes): Promise<CryptoKey> {
  if (raw.length !== POINT_LENGTH) {
    throw new TypeError('Invalid point')
  }
  return crypto.subtle.importKey('raw', raw, CURVE, false, [])
}

function importPrivate(secret: Bytes, publicKey: Bytes): Promise<CryptoKey> {
  const jwk: JsonWebKey = {
    kty: 'EC',
    crv: 'P-256',
    d: toBase64Url(secret),
    x: toBase64Url(publicKey.slice(1, 1 + COORD_LENGTH)),
    y: toBase64Url(publicKey.slice(1 + COORD_LENGTH)),
  }
  return crypto.subtle.importKey('jwk', jwk, CURVE, false, ['deriveBits'])
}

export async function openWithRecoveryV1(secret: Bytes, recipient: Bytes, ephemeral: Bytes): Promise<CryptoKey> {
  const privateKey = await importPrivate(secret, recipient)
  const shared = await crypto.subtle.deriveBits(
    { name: 'ECDH', public: await importPublic(ephemeral) },
    privateKey,
    256,
  )
  return hkdfAesKey(new Uint8Array(shared), concatBytes([ephemeral, recipient]), LABELS[1].recovery)
}
