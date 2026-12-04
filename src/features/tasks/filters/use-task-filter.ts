import { type Dispatch, type SetStateAction, useDeferredValue, useMemo, useState } from 'react'
import type { ViewModel } from '@/features/tasks/views/views'
import { filterModel } from './filter-model'
import { EMPTY_FILTER, type FilterVisibility, type TaskFilter, isFilterActive, visibleFilter } from './task-filter'

export interface TaskFilterState {
  filter: TaskFilter
  setFilter: Dispatch<SetStateAction<TaskFilter>>
  model: ViewModel
  active: boolean
}

export function useTaskFilter(model: ViewModel, visible: FilterVisibility): TaskFilterState {
  const [filter, setFilter] = useState<TaskFilter>(EMPTY_FILTER)
  const deferred = useDeferredValue(filter)
  const effective = useMemo(() => visibleFilter(deferred, visible), [deferred, visible])
  const filtered = useMemo(() => filterModel(model, effective), [model, effective])
  return { filter, setFilter, model: filtered, active: isFilterActive(effective) }
}
