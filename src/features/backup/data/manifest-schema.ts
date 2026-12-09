import '@/lib/zod-setup'
import { z } from 'zod/mini'
import { PROJECT_FIELDS, TASK_FIELDS, TASK_STATUSES, TASK_TYPES } from '@/db/types'

const id = z.string().check(z.minLength(1), z.maxLength(200))
const text = (max: number) => z.string().check(z.maxLength(max))
const time = z.number().check(z.int(), z.minimum(0))
const nullableTime = z.nullable(time)
const stamp = z.object({ t: time, d: text(200) })

const task = z.object({
  id,
  ts: z.partialRecord(z.enum(TASK_FIELDS), stamp),
  deleted: z.optional(stamp),
  updatedAt: time,
  projectId: z.nullable(id),
  type: z.enum(TASK_TYPES),
  title: text(10_000),
  notes: text(1_000_000),
  status: z.enum(TASK_STATUSES),
  completedAt: nullableTime,
  dueDate: z.nullable(z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/u))),
  priority: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  tags: z.array(text(200)).check(z.maxLength(500)),
  order: text(1000),
  parentId: z.nullable(id),
  trashedAt: nullableTime,
  createdAt: time,
})

const project = z.object({
  id,
  ts: z.partialRecord(z.enum(PROJECT_FIELDS), stamp),
  deleted: z.optional(stamp),
  updatedAt: time,
  name: text(10_000),
  color: text(100),
  order: text(1000),
  archivedAt: nullableTime,
})

const attachment = z.object({
  id,
  taskId: id,
  name: text(1000),
  type: text(255),
  size: time,
  createdAt: time,
  deleted: z.optional(time),
  bytes: time,
})

export const manifestSchema = z.object({
  format: z.literal(1),
  exportedAt: time,
  tasks: z.array(task),
  projects: z.array(project),
  attachments: z.array(attachment),
})

export type Manifest = z.infer<typeof manifestSchema>
export type ManifestAttachment = Manifest['attachments'][number]
