export interface Stamp {
  t: number
  d: string
}

interface SyncMeta<F extends string> {
  id: string
  ts: Partial<Record<F, Stamp>>
  deleted?: Stamp
  updatedAt: number
}

export const TASK_FIELDS = [
  'projectId',
  'type',
  'title',
  'notes',
  'status',
  'completedAt',
  'dueDate',
  'priority',
  'tags',
  'order',
  'parentId',
  'trashedAt',
] as const
export type TaskField = (typeof TASK_FIELDS)[number]

export const TASK_STATUSES = ['todo', 'doing', 'review', 'done'] as const
export type TaskStatus = (typeof TASK_STATUSES)[number]

export const TASK_TYPES = ['task', 'bug', 'improvement'] as const
export type TaskType = (typeof TASK_TYPES)[number]
export type Priority = 0 | 1 | 2 | 3

export interface LegacySubtask {
  id: string
  title: string
  done: boolean
}

export interface Task extends SyncMeta<TaskField> {
  projectId: string | null
  type: TaskType
  title: string
  notes: string
  status: TaskStatus
  completedAt: number | null
  dueDate: string | null
  priority: Priority
  tags: string[]
  order: string
  parentId: string | null
  trashedAt: number | null
  createdAt: number
}

export const PROJECT_FIELDS = ['name', 'color', 'order', 'archivedAt'] as const
export type ProjectField = (typeof PROJECT_FIELDS)[number]

export interface Project extends SyncMeta<ProjectField> {
  name: string
  color: string
  order: string
  archivedAt: number | null
}

export interface Attachment {
  id: string
  taskId: string
  name: string
  type: string
  size: number
  createdAt: number
  deleted?: number
}

export interface AttachmentData {
  id: string
  data: ArrayBuffer
}

export interface MetaEntry {
  key: 'deviceId' | 'lastExportAt' | 'recoveryKey' | 'importUndo' | 'importUndoAt'
  value: string | number | ArrayBuffer | Blob
}
