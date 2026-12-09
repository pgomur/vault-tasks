import { equalBytes, fromBase64 } from './bytes'
import { LABELS } from './constants'
import { VaultError } from './errors'
import { readHeader } from './header'
import { streamDigest } from './digest'
import { unwrapKey } from './keys'
import { asVaultError, bodyStream, verifyHeaderMac } from './open'
import type { SealCheck } from './seal'

export async function verifySealed(file: Blob, check: SealCheck): Promise<void> {
  const parsed = await readHeader(file)
  const slot = parsed.header.keys.find((key) => key.kind === 'password')
  if (slot === undefined) {
    throw new VaultError('corrupt')
  }
  const dek = await unwrapKey(check.passwordKek, fromBase64(slot.wrap), LABELS[parsed.header.v].wrapPassword)
  if (!equalBytes(dek, check.dek)) {
    throw new VaultError('corrupt')
  }
  await verifyHeaderMac(parsed, dek)
  const digest = await asVaultError(streamDigest(await bodyStream(file, parsed, dek)))
  dek.fill(0)
  check.dek.fill(0)
  if (!equalBytes(digest, check.digest)) {
    throw new VaultError('corrupt')
  }
}
