import type { CSSProperties, ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import type { VisibleColumns } from './columns'

interface ColumnHeaderProps {
  columns: VisibleColumns
  gridStyle: CSSProperties
}

export function ColumnHeader({ columns, gridStyle }: ColumnHeaderProps): ReactElement {
  const m = useMessages()
  return (
    <div
      aria-hidden="true"
      style={gridStyle}
      className="text-muted-foreground bg-background hidden gap-x-3 border-b px-2 pb-2 text-left text-xs font-medium lg:sticky lg:top-0 lg:z-10 lg:grid"
    >
      {columns.select ? <span /> : null}
      {columns.key ? <span className="pl-5">{m.list.key}</span> : null}
      <span>{m.list.summary}</span>
      {columns.status ? <span>{m.list.status}</span> : null}
      {columns.priority ? <span>{m.list.priorityColumn}</span> : null}
      {columns.project ? <span>{m.list.project}</span> : null}
      {columns.due ? <span>{m.list.due}</span> : null}
    </div>
  )
}
