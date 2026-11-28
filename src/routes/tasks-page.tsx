import type { ReactElement } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/db/db'

export function TasksPage(): ReactElement | null {
  const count = useLiveQuery(() => db.tasks.filter((t) => t.deleted === undefined).count(), [])

  if (count === undefined) {
    return null
  }

  return (
    <section>
      <h1 className="mb-4 text-xl font-semibold">Tareas</h1>
      {count === 0 ? (
        <p className="text-muted-foreground text-sm">Todavía no hay tareas.</p>
      ) : (
        <p className="text-sm">{count} tareas</p>
      )}
    </section>
  )
}
