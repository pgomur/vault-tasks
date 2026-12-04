import type { ViewModel } from '@/features/tasks/views/views'
import { type TaskFilter, isFilterActive, taskMatcher } from './task-filter'

export function filterModel(model: ViewModel, filter: TaskFilter): ViewModel {
  if (!isFilterActive(filter)) {
    return model
  }
  const matches = taskMatcher(filter)
  const groups = model.groups
    .map((group) => ({ ...group, tasks: group.tasks.filter(matches) }))
    .filter((group) => group.tasks.length > 0)
  return { ...model, groups, tasks: model.tasks.filter(matches) }
}
