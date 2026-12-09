import { db, type VaultDB } from '@/db/db'
import { KDF_FLOOR } from '../vtsk/constants'
import { headerLength, sealedSize } from '../vtsk/sealed-size'
import { buildPayload } from './payload'
import { readVault } from './read-vault'

export async function compressedLength(plain: Blob): Promise<number> {
  let total = 0
  await plain
    .stream()
    .pipeThrough(new CompressionStream('gzip'))
    .pipeTo(
      new WritableStream({
        write(chunk) {
          total += chunk.length
        },
      }),
    )
  return total
}

export async function measureExport(database: VaultDB = db): Promise<number> {
  const now = Date.now()
  const compressed = await compressedLength(buildPayload(await readVault(database), now))
  return sealedSize(compressed, headerLength(KDF_FLOOR, true))
}
