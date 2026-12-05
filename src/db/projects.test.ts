import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { VaultDB } from './db'
import { deleteProject } from './project-delete'
import { createProject, moveProject, setProjectArchived, updateProject } from './projects'
import { createTask } from './tasks'
import { trashTask } from './trash'
import type { Project, Task } from './types'

let database: VaultDB

beforeEach(() => {
  database = new VaultDB(`test-${crypto.randomUUID()}`)
})

afterEach(async () => {
  await database.delete()
})

async function project(id: string): Promise<Project> {
  const found = await database.projects.get(id)
  if (found === undefined) {
    throw new Error(`Project ${id} does not exist`)
  }
  return found
}

async function task(id: string): Promise<Task> {
  const found = await database.tasks.get(id)
  if (found === undefined) {
    throw new Error(`Task ${id} does not exist`)
  }
  return found
}

async function names(): Promise<string[]> {
  const ordered = await database.projects.orderBy('order').toArray()
  return ordered.filter((item) => item.deleted === undefined).map((item) => item.name)
}

describe('editing projects', () => {
  it('renames, recolors and archives a project with stamped fields', async () => {
    const id = await createProject({ name: 'Home', color: '#3B82F6' }, database)
    await updateProject(id, { name: 'House', color: '#EF4444' }, database)
    await setProjectArchived(id, true, database)
    const archived = await project(id)
    expect([archived.name, archived.color, archived.archivedAt !== null]).toEqual(['House', '#EF4444', true])
    expect(archived.ts.archivedAt).toBeDefined()
    await setProjectArchived(id, false, database)
    expect((await project(id)).archivedAt).toBeNull()
  })

  it('moves a project before another one or to the end', async () => {
    const a = await createProject({ name: 'A', color: '#3B82F6' }, database)
    await createProject({ name: 'B', color: '#3B82F6' }, database)
    const c = await createProject({ name: 'C', color: '#3B82F6' }, database)
    await moveProject(c, a, database)
    expect(await names()).toEqual(['C', 'A', 'B'])
    await moveProject(c, null, database)
    expect(await names()).toEqual(['A', 'B', 'C'])
  })
})

describe('deleting projects', () => {
  it('can keep the tasks without a project', async () => {
    const id = await createProject({ name: 'Trip', color: '#3B82F6' }, database)
    const parent = await createTask({ title: 'Plan', projectId: id }, database)
    const child = await createTask({ title: 'Pack', parentId: parent }, database)
    await deleteProject(id, 'unassign', database)
    expect((await project(id)).deleted).toBeDefined()
    expect((await project(id)).name).toBe('')
    const kept = await Promise.all([task(parent), task(child)])
    expect(kept.map((item) => [item.projectId, item.trashedAt])).toEqual([
      [null, null],
      [null, null],
    ])
  })

  it('can send the tasks to the deleted tasks without a project', async () => {
    const id = await createProject({ name: 'Trip', color: '#3B82F6' }, database)
    const open = await createTask({ title: 'Plan', projectId: id }, database)
    const earlier = await createTask({ title: 'Old', projectId: id }, database)
    await trashTask(earlier, database)
    await database.tasks.update(earlier, { trashedAt: 1 })
    await deleteProject(id, 'trash', database)
    const [plan, old] = await Promise.all([task(open), task(earlier)])
    expect([plan.projectId, plan.trashedAt !== null, plan.title]).toEqual([null, true, 'Plan'])
    expect([old.projectId, old.trashedAt]).toEqual([null, 1])
  })
})
