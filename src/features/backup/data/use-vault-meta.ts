import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/db'
import { parseRecoveryState, type RecoveryState } from './recovery-store'

export function useRecoveryState(): RecoveryState | undefined {
  return useLiveQuery(async () => parseRecoveryState((await db.meta.get('recoveryKey'))?.value), [])
}

export function useImportUndoAt(): number | null | undefined {
  return useLiveQuery(async () => {
    const entry = await db.meta.get('importUndoAt')
    return typeof entry?.value === 'number' ? entry.value : null
  }, [])
}
