import { useMemo } from 'react'
import { useHomeSettings } from '@/features/tasks/home/home-settings-store'
import type { FilterVisibility } from '@/features/tasks/filters/task-filter'
import { ALL_COLUMNS, type TableColumns } from '@/features/tasks/list/columns'
import type { View } from './views'

export interface TableOptions {
  columns: TableColumns
  filters: FilterVisibility
}

export function useTableOptions(view: View): TableOptions {
  const { columns, filters } = useHomeSettings()
  const { kind } = view
  return useMemo(
    () =>
      kind === 'home'
        ? { columns, filters: { ...filters, date: false } }
        : {
            columns: ALL_COLUMNS,
            filters: {
              status: kind !== 'completed',
              priority: true,
              type: true,
              project: kind !== 'project',
              date: true,
            },
          },
    [kind, columns, filters],
  )
}
