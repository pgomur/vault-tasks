import { tombstone } from '@/db/trash'
import type { Attachment, Project, Task } from '@/db/types'
import type { Manifest } from './manifest-schema'
import { attachmentAction, mergeProject, mergeTask } from './merge'

export interface Counts {
  tasks: number
  projects: number
  attachments: number
}

export interface MergePlan {
  tasks: Task[]
  projects: Project[]
  addAttachments: Attachment[]
  removeAttachments: string[]
  purgeAttachments: string[]
  added: Counts
  updated: Counts
}

export interface LocalState {
  tasks: ReadonlyMap<string, Task>
  projects: ReadonlyMap<string, Project>
  attachments: ReadonlyMap<string, Attachment>
}

function changed<R extends { id: string; deleted?: unknown }>(
  incoming: readonly R[],
  local: ReadonlyMap<string, R>,
  merge: (current: R | undefined, next: R) => R,
): { records: R[]; added: number; updated: number } {
  const records: R[] = []
  let added = 0
  let updated = 0
  for (const next of incoming) {
    const current = local.get(next.id)
    const merged = merge(current, next)
    if (merged !== current) {
      records.push(merged)
      const alive = merged.deleted === undefined
      added += current === undefined && alive ? 1 : 0
      updated += current === undefined ? 0 : 1
    }
  }
  return { records, added, updated }
}

function orphanTombstones(finalTasks: ReadonlyMap<string, Task>): Task[] {
  const orphans: Task[] = []
  for (const task of finalTasks.values()) {
    const parent = task.parentId === null ? undefined : finalTasks.get(task.parentId)
    if (task.deleted === undefined && parent?.deleted !== undefined) {
      orphans.push(tombstone(task.id, parent.deleted))
    }
  }
  return orphans
}

function isAlive(task: Task | undefined): task is Task {
  return task !== undefined && task.deleted === undefined
}

function childrenToAlign(finalTasks: ReadonlyMap<string, Task>): Task[] {
  const aligned: Task[] = []
  for (const task of finalTasks.values()) {
    const parent = task.parentId === null ? undefined : finalTasks.get(task.parentId)
    if (task.deleted === undefined && isAlive(parent) && parent.projectId !== task.projectId) {
      const stamp = parent.ts.projectId ?? { t: parent.updatedAt, d: '' }
      aligned.push({
        ...task,
        projectId: parent.projectId,
        ts: { ...task.ts, projectId: stamp },
        updatedAt: Math.max(task.updatedAt, stamp.t),
      })
    }
  }
  return aligned
}

function mergedTasks(manifest: Manifest, local: LocalState): ReturnType<typeof changed<Task>> {
  const { records } = changed(manifest.tasks, local.tasks, mergeTask)
  const byId = new Map(records.map((task) => [task.id, task] as const))
  for (const orphan of orphanTombstones(new Map([...local.tasks, ...byId]))) {
    byId.set(orphan.id, orphan)
  }
  for (const child of childrenToAlign(new Map([...local.tasks, ...byId]))) {
    byId.set(child.id, child)
  }
  const final = [...byId.values()]
  return {
    records: final,
    added: final.filter((task) => !local.tasks.has(task.id) && task.deleted === undefined).length,
    updated: final.filter((task) => local.tasks.has(task.id)).length,
  }
}

export function planMerge(manifest: Manifest, local: LocalState): MergePlan {
  const tasks = mergedTasks(manifest, local)
  const projects = changed(manifest.projects, local.projects, mergeProject)
  const finalTasks = new Map([...local.tasks, ...tasks.records.map((task) => [task.id, task] as const)])
  const addAttachments: Attachment[] = []
  const removeAttachments: string[] = []
  for (const { bytes: _bytes, ...incoming } of manifest.attachments) {
    const action = attachmentAction(
      local.attachments.get(incoming.id),
      incoming,
      isAlive(finalTasks.get(incoming.taskId)),
    )
    if (action === 'add') {
      addAttachments.push(incoming)
    } else if (action === 'remove') {
      removeAttachments.push(incoming.id)
    }
  }
  const purgeAttachments = [...local.attachments.values()]
    .filter((file) => !isAlive(finalTasks.get(file.taskId)) && !removeAttachments.includes(file.id))
    .map((file) => file.id)
  return {
    tasks: tasks.records,
    projects: projects.records,
    addAttachments,
    removeAttachments,
    purgeAttachments,
    added: { tasks: tasks.added, projects: projects.added, attachments: addAttachments.length },
    updated: {
      tasks: tasks.updated,
      projects: projects.updated,
      attachments: removeAttachments.length + purgeAttachments.length,
    },
  }
}

export function liveCounts(state: {
  tasks: readonly Task[]
  projects: readonly Project[]
  attachments: readonly Attachment[]
}): Counts {
  return {
    tasks: state.tasks.filter((task) => task.deleted === undefined && task.parentId === null).length,
    projects: state.projects.filter((project) => project.deleted === undefined).length,
    attachments: state.attachments.filter((attachment) => attachment.deleted === undefined).length,
  }
}
