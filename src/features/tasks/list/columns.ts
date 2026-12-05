import type { ColumnKey } from '@/features/tasks/home/home-settings'

export type TableColumns = Readonly<Record<ColumnKey, boolean>>

export const ALL_COLUMNS: TableColumns = { key: true, status: true, priority: true, project: true, due: true }

export interface VisibleColumns extends TableColumns {
  select: boolean
  template: string
}

export function visibleColumns(columns: TableColumns, compact: boolean, select: boolean): VisibleColumns {
  const shown = { ...columns, project: columns.project && !compact, due: columns.due && !compact }
  const template = [
    select && '32px',
    shown.key && '92px',
    'minmax(0,1fr)',
    shown.status && '112px',
    shown.priority && '76px',
    shown.project && '112px',
    shown.due && '72px',
  ]
    .filter((width) => width !== false)
    .join(' ')
  return { ...shown, select, template }
}
