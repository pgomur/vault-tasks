import { db, type VaultDB } from './db'
import { newStamp } from './stamps'
import { emitTasksWritten } from './task-events'
import type { Project, Stamp, Task } from './types'

export type ProjectTasksFate = 'unassign' | 'trash'

function releaseTask(task: Task, trash: boolean, stamp: Stamp): Task {
  const trashedAt = trash && task.trashedAt === null ? stamp.t : task.trashedAt
  return {
    ...task,
    projectId: null,
    trashedAt,
    ts: { ...task.ts, projectId: stamp, ...(trashedAt === task.trashedAt ? {} : { trashedAt: stamp }) },
    updatedAt: stamp.t,
  }
}

function projectTombstone(id: string, stamp: Stamp): Project {
  return { id, name: '', color: '', order: '', archivedAt: null, ts: {}, deleted: stamp, updatedAt: stamp.t }
}

export async function deleteProject(id: string, fate: ProjectTasksFate, database: VaultDB = db): Promise<void> {
  const stamp = await newStamp(database)
  const written = await database.transaction('rw', [database.projects, database.tasks], async () => {
    const project = await database.projects.get(id)
    if (project === undefined || project.deleted !== undefined) {
      return []
    }
    const tasks = await database.tasks.where('projectId').equals(id).toArray()
    const released = tasks
      .filter((task) => task.deleted === undefined)
      .map((task) => releaseTask(task, fate === 'trash', stamp))
    await database.tasks.bulkPut(released)
    await database.projects.put(projectTombstone(id, stamp))
    return released
  })
  if (written.length > 0) {
    emitTasksWritten(database, written)
  }
}
