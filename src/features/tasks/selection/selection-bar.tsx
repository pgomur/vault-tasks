import type { ReactElement } from 'react'
import type { Project, Task } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { DateAction } from './bar-date-action'
import { PriorityAction, ProjectAction, StatusAction } from './bar-edit-actions'
import { BarMenusProvider } from './bar-menus-provider'
import { TypeAction } from './bar-type-action'
import { BarClose, BarDivider } from './bar-parts'
import { DeletedActions, TrashAction } from './bar-trash-actions'
import { useBulk } from './use-bulk'

interface SelectionBarProps {
  tasks: readonly Task[]
  projects: readonly Project[]
}

function BarContent({ tasks, projects }: SelectionBarProps): ReactElement {
  const m = useMessages()
  const bulk = useBulk(tasks)
  return (
    <div className="bg-popover text-popover-foreground pointer-events-auto flex w-full items-center justify-between gap-0.5 overflow-x-auto sm:w-auto sm:justify-start rounded-xl border p-1.5 shadow-lg">
      <span className="px-1.5 text-sm font-medium whitespace-nowrap tabular-nums">
        {m.selection.count(tasks.length)}
      </span>
      <BarDivider />
      {bulk.live.length > 0 ? (
        <>
          <StatusAction bulk={bulk} />
          <TypeAction bulk={bulk} />
          <PriorityAction bulk={bulk} />
          <ProjectAction bulk={bulk} projects={projects} />
          <DateAction bulk={bulk} />
          <TrashAction bulk={bulk} />
        </>
      ) : null}
      {bulk.trashed.length > 0 ? <DeletedActions bulk={bulk} /> : null}
      <BarDivider className="max-sm:hidden" />
      <BarClose />
    </div>
  )
}

export function SelectionBar({ tasks, projects }: SelectionBarProps): ReactElement | null {
  const m = useMessages()
  if (tasks.length === 0) {
    return null
  }
  return (
    <section
      aria-label={m.selection.bar}
      className="pointer-events-none fixed inset-x-0 bottom-[calc(1.5rem+env(safe-area-inset-bottom))] z-40 flex justify-center px-3 lg:bottom-6 lg:pl-[calc(var(--sidebar-width)+1rem)] lg:group-has-data-[collapsible=icon]/sidebar-wrapper:pl-[calc(var(--sidebar-width-icon)+1rem)]"
    >
      <BarMenusProvider>
        <BarContent tasks={tasks} projects={projects} />
      </BarMenusProvider>
    </section>
  )
}
