import { useMemo } from 'react'
import type { ColumnKey, FilterKey, SectionKey } from '@/features/tasks/home/home-settings'
import { UPCOMING_DAYS } from '@/features/tasks/views/views'
import { useMessages } from '@/i18n/locale'

export interface FlagLabels {
  sections: Record<SectionKey, string>
  columns: Record<ColumnKey, string>
  filters: Record<FilterKey, string>
}

export function useFlagLabels(): FlagLabels {
  const m = useMessages()
  return useMemo(
    () => ({
      sections: {
        overdue: m.views.overdue,
        today: m.views.today,
        undated: m.views.noDate,
        upcoming: m.views.nextDays(UPCOMING_DAYS),
      },
      columns: {
        key: m.list.key,
        status: m.list.status,
        priority: m.list.priorityColumn,
        project: m.list.project,
        due: m.list.due,
      },
      filters: {
        status: m.filters.status,
        priority: m.filters.priority,
        type: m.filters.type,
        project: m.filters.project,
      },
    }),
    [m],
  )
}
