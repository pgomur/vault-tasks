import type { Task } from '@/db/types'
import { NO_DUE, type TaskIndex, dueKey, firstIndex } from '@/features/tasks/store/task-index'

export function tasksInRange(index: TaskIndex, from: string, to: string): Task[] {
  const start = firstIndex(index.pending, (task) => dueKey(task) >= from)
  const end = firstIndex(index.pending, (task) => dueKey(task) > to)
  const done = index.done.filter((task) => task.dueDate !== null && task.dueDate >= from && task.dueDate <= to)
  return [...index.pending.slice(start, end), ...done]
}

export function undatedTasks(index: TaskIndex): Task[] {
  return index.pending.slice(firstIndex(index.pending, (task) => dueKey(task) >= NO_DUE))
}

export function groupByDay(tasks: readonly Task[]): Map<string, Task[]> {
  const days = new Map<string, Task[]>()
  for (const task of tasks) {
    if (task.dueDate !== null) {
      const list = days.get(task.dueDate)
      if (list === undefined) {
        days.set(task.dueDate, [task])
      } else {
        list.push(task)
      }
    }
  }
  return days
}
