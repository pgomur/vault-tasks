import { db, type VaultDB } from '@/db/db'
import { compressedLength } from '../vtsk/compress'
import { KDF_FLOOR } from '../vtsk/constants'
import { headerLength, sealedSize } from '../vtsk/sealed-size'
import { buildPayload } from './payload'
import { readVault } from './read-vault'

export async function measureExport(database: VaultDB = db): Promise<number> {
  const now = Date.now()
  const compressed = await compressedLength(buildPayload(await readVault(database), now))
  return sealedSize(compressed, headerLength(KDF_FLOOR, true))
}
