import { p384 } from '@noble/curves/nist.js'
import { ml_kem1024 } from '@noble/post-quantum/ml-kem.js'
import { type Bytes, concatBytes, randomBytes, toHex } from './bytes'
import { KEY_LENGTH, LABELS, RECOVERY_DERIVE } from './constants'
import { hkdfAesKey, sha256 } from './keys'

const EC_SEED = 72
const KEM_SEED = 64
const EC_SHARED = 48

export interface RecoveryPublic {
  ec: Bytes
  kem: Bytes
}

interface RecoveryKeys extends RecoveryPublic {
  ecSecret: Bytes
  kemSecret: Bytes
}

async function expand(seed: Bytes, info: Bytes, length: number): Promise<Bytes> {
  const base = await crypto.subtle.importKey('raw', seed, 'HKDF', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits(
    { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(0), info },
    base,
    length * 8,
  )
  return new Uint8Array(bits)
}

export async function deriveRecovery(seed: Bytes): Promise<RecoveryKeys> {
  const ecSeed = await expand(seed, RECOVERY_DERIVE.ec, EC_SEED)
  const kemSeed = await expand(seed, RECOVERY_DERIVE.kem, KEM_SEED)
  const ecSecret = p384.utils.randomSecretKey(ecSeed)
  const kem = ml_kem1024.keygen(kemSeed)
  ecSeed.fill(0)
  kemSeed.fill(0)
  return { ecSecret, ec: p384.getPublicKey(ecSecret, false), kemSecret: kem.secretKey, kem: kem.publicKey }
}

export async function createRecoverySeed(): Promise<{ seed: Bytes; publicKey: RecoveryPublic }> {
  const seed = randomBytes(KEY_LENGTH)
  const keys = await deriveRecovery(seed)
  keys.ecSecret.fill(0)
  keys.kemSecret.fill(0)
  return { seed, publicKey: { ec: keys.ec, kem: keys.kem } }
}

export async function recoveryId(publicKey: RecoveryPublic): Promise<string> {
  return toHex((await sha256(concatBytes([publicKey.ec, publicKey.kem]))).slice(0, 8))
}

async function combine(ecShared: Bytes, kemShared: Bytes, transcript: readonly Uint8Array[]): Promise<CryptoKey> {
  const salt = await sha256(concatBytes(transcript))
  const ikm = concatBytes([ecShared, kemShared])
  const kek = await hkdfAesKey(ikm, salt, LABELS[2].recovery)
  ikm.fill(0)
  return kek
}

export async function sealToRecoveryV2(
  recipient: RecoveryPublic,
): Promise<{ ephemeral: Bytes; cipherText: Bytes; kek: CryptoKey }> {
  const ephemeralSecret = p384.utils.randomSecretKey()
  const ephemeral = p384.getPublicKey(ephemeralSecret, false)
  const ecShared = p384.getSharedSecret(ephemeralSecret, recipient.ec, true).slice(1, 1 + EC_SHARED)
  ephemeralSecret.fill(0)
  const { cipherText, sharedSecret } = ml_kem1024.encapsulate(recipient.kem)
  const kek = await combine(ecShared, sharedSecret, [ephemeral, cipherText, recipient.ec, recipient.kem])
  ecShared.fill(0)
  sharedSecret.fill(0)
  return { ephemeral, cipherText, kek }
}

export async function openWithRecoveryV2(seed: Bytes, ephemeral: Bytes, cipherText: Bytes): Promise<CryptoKey> {
  const keys = await deriveRecovery(seed)
  const ecShared = p384.getSharedSecret(keys.ecSecret, ephemeral, true).slice(1, 1 + EC_SHARED)
  const kemShared = ml_kem1024.decapsulate(cipherText, keys.kemSecret)
  keys.ecSecret.fill(0)
  keys.kemSecret.fill(0)
  const kek = await combine(ecShared, kemShared, [ephemeral, cipherText, keys.ec, keys.kem])
  ecShared.fill(0)
  kemShared.fill(0)
  return kek
}
