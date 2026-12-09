import { equalBytes, fromBase64 } from './bytes'
import { LABELS } from './constants'
import { VaultError } from './errors'
import { readHeader } from './header'
import { sha256, unwrapKey } from './keys'
import { openBody, verifyHeaderMac } from './open'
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
  const plain = await openBody(file, parsed, dek)
  dek.fill(0)
  check.dek.fill(0)
  if (!equalBytes(await sha256(new Uint8Array(await plain.arrayBuffer())), check.digest)) {
    throw new VaultError('corrupt')
  }
}
