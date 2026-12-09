import type { Attachment, Project, ProjectField, Task, TaskField } from '@/db/types'
import { PROJECT_FIELDS, TASK_FIELDS } from '@/db/types'
import type { Manifest } from './manifest-schema'
import { type LocalState, type MergePlan, planMerge } from './plan'

export interface RecordChange<R, F> {
  record: R
  fields: F[]
}

export interface ChangeList<R, F> {
  added: R[]
  updated: Array<RecordChange<R, F>>
  removed: R[]
}

export interface ImportPreview {
  tasks: ChangeList<Task, TaskField>
  projects: ChangeList<Project, ProjectField>
  files: { added: Attachment[]; removed: Attachment[] }
}

const HIDDEN_TASK_FIELDS: ReadonlySet<TaskField> = new Set(['completedAt'])

interface Alive {
  id: string
  deleted?: unknown
}

function isAlive<R extends Alive>(record: R | undefined): record is R {
  return record !== undefined && record.deleted === undefined
}

function changedFields<R, F extends string & keyof R>(before: R, after: R, fields: readonly F[]): F[] {
  return fields.filter((field) => JSON.stringify(before[field]) !== JSON.stringify(after[field]))
}

function diff<R extends Alive, F extends string & keyof R>(
  pairs: ReadonlyArray<readonly [R | undefined, R | undefined]>,
  fields: readonly F[],
): ChangeList<R, F> {
  const list: ChangeList<R, F> = { added: [], updated: [], removed: [] }
  for (const [before, after] of pairs) {
    if (isAlive(after) && !isAlive(before)) {
      list.added.push(after)
    } else if (isAlive(before) && !isAlive(after)) {
      list.removed.push(before)
    } else if (isAlive(before) && isAlive(after)) {
      const changed = changedFields(before, after, fields)
      if (changed.length > 0) {
        list.updated.push({ record: after, fields: changed })
      }
    }
  }
  return list
}

const TASK_DIFF_FIELDS = TASK_FIELDS.filter((field) => !HIDDEN_TASK_FIELDS.has(field))

function pairsFor<R extends Alive>(local: ReadonlyMap<string, R>, next: ReadonlyMap<string, R>, all: boolean) {
  const ids = all ? new Set([...local.keys(), ...next.keys()]) : new Set(next.keys())
  return [...ids].map((id) => [local.get(id), all || next.has(id) ? next.get(id) : local.get(id)] as const)
}

function byId<R extends { id: string }>(records: readonly R[]): Map<string, R> {
  return new Map(records.map((record) => [record.id, record]))
}

export function mergePreview(local: LocalState, plan: MergePlan): ImportPreview {
  const merged = { tasks: byId(plan.tasks), projects: byId(plan.projects) }
  return {
    tasks: diff(pairsFor(local.tasks, merged.tasks, false), TASK_DIFF_FIELDS),
    projects: diff(pairsFor(local.projects, merged.projects, false), PROJECT_FIELDS),
    files: {
      added: plan.addAttachments,
      removed: [...plan.removeAttachments, ...plan.purgeAttachments].flatMap((id) => {
        const file = local.attachments.get(id)
        return file === undefined || file.deleted !== undefined ? [] : [file]
      }),
    },
  }
}

export function replacePreview(manifest: Manifest, local: LocalState): ImportPreview {
  const files = diff(
    pairsFor(local.attachments, byId(manifest.attachments.map(({ bytes: _bytes, ...file }) => file)), true),
    [],
  )
  return {
    tasks: diff(pairsFor(local.tasks, byId(manifest.tasks), true), TASK_DIFF_FIELDS),
    projects: diff(pairsFor(local.projects, byId(manifest.projects), true), PROJECT_FIELDS),
    files: { added: files.added, removed: files.removed },
  }
}

export interface ImportPreviews {
  plan: MergePlan
  merge: ImportPreview
  replace: ImportPreview
}

export function buildPreviews(manifest: Manifest, local: LocalState): ImportPreviews {
  const plan = planMerge(manifest, local)
  return { plan, merge: mergePreview(local, plan), replace: replacePreview(manifest, local) }
}
