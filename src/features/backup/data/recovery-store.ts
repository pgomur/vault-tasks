import '@/lib/zod-setup'
import { z } from 'zod/mini'
import { db, type VaultDB } from '@/db/db'
import { fromBase64, toBase64 } from '../vtsk/bytes'
import type { RecoveryPublic } from '../vtsk/recovery-v2'

const storedSchema = z.object({
  v: z.literal(2),
  id: z.string(),
  ec: z.string(),
  kem: z.string(),
  createdAt: z.number(),
})

export interface RecoveryInfo {
  id: string
  publicKey: RecoveryPublic
  createdAt: number
}

export interface RecoveryState {
  info: RecoveryInfo | null
  outdated: boolean
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value)
  } catch {
    return null
  }
}

export function parseRecoveryState(value: unknown): RecoveryState {
  if (typeof value !== 'string') {
    return { info: null, outdated: false }
  }
  const parsed = storedSchema.safeParse(parseJson(value))
  if (!parsed.success) {
    return { info: null, outdated: true }
  }
  const { id, ec, kem, createdAt } = parsed.data
  return { info: { id, publicKey: { ec: fromBase64(ec), kem: fromBase64(kem) }, createdAt }, outdated: false }
}

export async function readRecoveryInfo(database: VaultDB = db): Promise<RecoveryInfo | null> {
  return parseRecoveryState((await database.meta.get('recoveryKey'))?.value).info
}

export async function saveRecoveryInfo(info: RecoveryInfo, database: VaultDB = db): Promise<void> {
  const { id, publicKey, createdAt } = info
  const value = JSON.stringify({ v: 2, id, ec: toBase64(publicKey.ec), kem: toBase64(publicKey.kem), createdAt })
  await database.meta.put({ key: 'recoveryKey', value })
}

export async function markExported(at: number, database: VaultDB = db): Promise<void> {
  await database.meta.put({ key: 'lastExportAt', value: at })
}
