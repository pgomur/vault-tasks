import { type Bytes, fromBase64 } from './bytes'
import { LABELS } from './constants'
import type { VaultHeader } from './header-schema'
import { unwrapKey } from './keys'
import { openWithRecoveryV1 } from './recovery-v1'
import { openWithRecoveryV2 } from './recovery-v2'

function attempts(header: VaultHeader, secret: Bytes): Array<Promise<Bytes>> {
  if (header.v === 1) {
    return header.keys.flatMap((slot) =>
      slot.kind === 'recovery'
        ? [
            openWithRecoveryV1(secret, fromBase64(slot.rpk), fromBase64(slot.epk)).then((kek) =>
              unwrapKey(kek, fromBase64(slot.wrap), LABELS[1].wrapRecovery),
            ),
          ]
        : [],
    )
  }
  return header.keys.flatMap((slot) =>
    slot.kind === 'recovery'
      ? [
          openWithRecoveryV2(secret, fromBase64(slot.epk), fromBase64(slot.kem)).then((kek) =>
            unwrapKey(kek, fromBase64(slot.wrap), LABELS[2].wrapRecovery),
          ),
        ]
      : [],
  )
}

export function openRecoverySlots(header: VaultHeader, secret: Bytes): Promise<Bytes> {
  return Promise.any(attempts(header, secret))
}
