import { describe, expect, it } from 'vitest'
import type { Task } from '@/db/types'
import { indexTasks } from '@/features/tasks/store/task-index'
import { groupByDay, tasksInRange, undatedTasks } from './calendar-tasks'

function task(title: string, dueDate: string | null, done = false): Task {
  return {
    id: crypto.randomUUID(),
    ts: {},
    updatedAt: 0,
    createdAt: 0,
    projectId: null,
    type: 'task',
    title,
    notes: '',
    status: done ? 'done' : 'todo',
    completedAt: done ? 1 : null,
    dueDate,
    priority: 0,
    tags: [],
    order: 'a0',
    parentId: null,
    trashedAt: null,
  }
}

describe('calendar tasks', () => {
  const index = indexTasks([
    task('Before', '2026-11-29'),
    task('First', '2026-11-30'),
    task('Done in range', '2026-12-02', true),
    task('Last', '2026-12-06'),
    task('After', '2026-12-07'),
    task('Done outside', '2026-12-08', true),
    task('Someday', null),
  ])

  it('keeps pending and completed tasks due inside the range', () => {
    const titles = tasksInRange(index, '2026-11-30', '2026-12-06').map((item) => item.title)
    expect(titles).toEqual(['First', 'Last', 'Done in range'])
  })

  it('lists pending tasks without date and groups the rest by day', () => {
    expect(undatedTasks(index).map((item) => item.title)).toEqual(['Someday'])
    const days = groupByDay(tasksInRange(index, '2026-11-30', '2026-12-06'))
    expect([...days.keys()]).toEqual(['2026-11-30', '2026-12-06', '2026-12-02'])
    expect(days.get('2026-12-02')?.map((item) => item.title)).toEqual(['Done in range'])
  })
})
