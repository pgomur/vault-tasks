import { useMemo } from 'react'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import type { ViewModel } from '@/features/tasks/views/views'
import { tasksInRange, undatedTasks } from './calendar-tasks'

const NO_TASKS: never[] = []

export function useCalendarModel(first: string, last: string): ViewModel {
  const index = useTaskSnapshot()?.index
  return useMemo<ViewModel>(
    () => ({
      title: '',
      subtitle: '',
      groups: [],
      emptyText: '',
      newTask: {},
      tasks: index === undefined ? NO_TASKS : [...tasksInRange(index, first, last), ...undatedTasks(index)],
    }),
    [index, first, last],
  )
}
