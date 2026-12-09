import type { Attachment, Project, Stamp, Task } from '@/db/types'
import { PROJECT_FIELDS, TASK_FIELDS } from '@/db/types'

interface Stamped<F extends string> {
  id: string
  ts: Partial<Record<F, Stamp>>
  deleted?: Stamp
  updatedAt: number
}

export function isNewer(candidate: Stamp | undefined, current: Stamp | undefined): boolean {
  if (candidate === undefined) {
    return false
  }
  if (current === undefined) {
    return true
  }
  return candidate.t === current.t ? candidate.d > current.d : candidate.t > current.t
}

function mergeStamped<F extends string, R extends Stamped<F> & Record<F, unknown>>(
  local: R,
  incoming: R,
  fields: readonly F[],
): R {
  if (local.deleted !== undefined) {
    return local
  }
  if (incoming.deleted !== undefined) {
    return incoming
  }
  const merged: R = { ...local, ts: { ...local.ts }, updatedAt: Math.max(local.updatedAt, incoming.updatedAt) }
  for (const field of fields) {
    if (isNewer(incoming.ts[field], local.ts[field])) {
      merged[field] = incoming[field]
      merged.ts[field] = incoming.ts[field]
    }
  }
  return merged
}

export function mergeTask(local: Task | undefined, incoming: Task): Task {
  return local === undefined ? incoming : mergeStamped(local, incoming, TASK_FIELDS)
}

export function mergeProject(local: Project | undefined, incoming: Project): Project {
  return local === undefined ? incoming : mergeStamped(local, incoming, PROJECT_FIELDS)
}

export type AttachmentAction = 'add' | 'remove' | 'keep'

export function attachmentAction(
  local: Attachment | undefined,
  incoming: Attachment,
  taskAlive: boolean,
): AttachmentAction {
  if (incoming.deleted !== undefined) {
    return local !== undefined && local.deleted === undefined ? 'remove' : 'keep'
  }
  return local === undefined && taskAlive ? 'add' : 'keep'
}

export function sameRecord(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}
