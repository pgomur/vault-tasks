import { type ChangeEvent, type Dispatch, type SetStateAction, useMemo } from 'react'
import type { Priority, TaskType } from '@/db/types'
import { EMPTY_FILTER, type StatusFacet, type TaskFilter, toggleValue } from './task-filter'

export interface FilterHandlers {
  text: (event: ChangeEvent<HTMLInputElement>) => void
  status: (value: StatusFacet) => void
  priority: (value: Priority) => void
  type: (value: TaskType) => void
  project: (value: string) => void
  dates: (from: string | null, to: string | null) => void
  reset: () => void
}

export function useFilterHandlers(onChange: Dispatch<SetStateAction<TaskFilter>>): FilterHandlers {
  return useMemo(
    () => ({
      text: (event) => {
        const text = event.target.value
        onChange((current) => ({ ...current, text }))
      },
      status: (value) => {
        onChange((current) => ({ ...current, statuses: toggleValue(current.statuses, value) }))
      },
      priority: (value) => {
        onChange((current) => ({ ...current, priorities: toggleValue(current.priorities, value) }))
      },
      type: (value) => {
        onChange((current) => ({ ...current, types: toggleValue(current.types, value) }))
      },
      project: (value) => {
        onChange((current) => ({ ...current, projects: toggleValue(current.projects, value) }))
      },
      dates: (dateFrom, dateTo) => {
        onChange((current) => ({ ...current, dateFrom, dateTo }))
      },
      reset: () => {
        onChange(EMPTY_FILTER)
      },
    }),
    [onChange],
  )
}
