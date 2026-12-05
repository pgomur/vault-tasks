import { TASK_TITLE_MAX } from '@/db/limits'
import '@/lib/zod-setup'
import { z } from 'zod'
import type { NewTask } from '@/db/tasks'
import { TASK_TYPES, type Priority } from '@/db/types'

export const newTaskSchema = z.object({
  title: z.string().trim().min(1, 'titleRequired').max(TASK_TITLE_MAX, 'titleTooLong'),
  type: z.enum(TASK_TYPES),
  projectId: z.string(),
  dueDate: z.string(),
  priority: z.enum(['0', '1', '2', '3']),
})

export type NewTaskValues = z.infer<typeof newTaskSchema>

const PRIORITY_BY_VALUE: Record<NewTaskValues['priority'], Priority> = { '0': 0, '1': 1, '2': 2, '3': 3 }

export function initialNewTaskValues(defaults: Omit<NewTask, 'title'> | undefined): NewTaskValues {
  return {
    title: '',
    type: defaults?.type ?? 'task',
    projectId: defaults?.projectId ?? '',
    dueDate: defaults?.dueDate ?? '',
    priority: '0',
  }
}

export function toNewTask(values: NewTaskValues): NewTask {
  return {
    title: values.title,
    type: values.type,
    projectId: values.projectId === '' ? null : values.projectId,
    dueDate: values.dueDate === '' ? null : values.dueDate,
    priority: PRIORITY_BY_VALUE[values.priority],
  }
}
