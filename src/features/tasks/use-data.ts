import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/db'
import type { Project } from '@/db/types'

export function useProjects(): Project[] | undefined {
  return useLiveQuery(
    async () => (await db.projects.orderBy('order').toArray()).filter((p) => p.deleted === undefined),
    [],
  )
}

export function useLastExportAt(): number | null | undefined {
  return useLiveQuery(async () => {
    const entry = await db.meta.get('lastExportAt')
    return typeof entry?.value === 'number' ? entry.value : null
  }, [])
}
