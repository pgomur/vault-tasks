import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addAttachments, listAttachments, removeAttachment } from '@/db/attachments'
import type { VaultDB } from '@/db/db'
import { createProject } from '@/db/projects'
import { createTask, updateTask } from '@/db/tasks'
import { purgeTasks } from '@/db/trash'
import { localState } from './apply'
import { discardUndo, importVault, undoImport } from './import'
import { planMerge } from './plan'
import { exportFrom, firstFileId, freshDb, textFile } from './test-db'

let laptop: VaultDB
let phone: VaultDB
let clock = 1_000

beforeEach(() => {
  laptop = freshDb()
  phone = freshDb()
  vi.spyOn(Date, 'now').mockImplementation(() => {
    clock += 1
    return clock
  })
})

afterEach(async () => {
  vi.restoreAllMocks()
  await Promise.all([laptop.delete(), phone.delete()])
})

async function titles(database: VaultDB): Promise<string[]> {
  return (await database.tasks.toArray()).map((task) => task.title).toSorted()
}

describe('merging a backup', () => {
  it('merges into existing data keeping the newest edit of each field', async () => {
    const shared = await createTask({ title: 'Shared' }, laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    await updateTask(shared, { title: 'Renamed on phone' }, phone)
    await updateTask(shared, { priority: 3 }, laptop)
    await createTask({ title: 'Only laptop' }, laptop)
    await createTask({ title: 'Only phone' }, phone)
    const backup = await exportFrom(laptop)
    const preview = planMerge(backup.manifest, await localState(phone))
    expect(preview.added.tasks).toBe(1)
    expect(preview.updated.tasks).toBe(1)
    await importVault(backup, 'merge', phone)
    expect(await titles(phone)).toEqual(['Only laptop', 'Only phone', 'Renamed on phone'])
    expect((await phone.tasks.get(shared))?.priority).toBe(3)
  })

  it('brings files along and propagates file removals', async () => {
    const id = await createTask({ title: 'Report' }, laptop)
    await addAttachments(id, [textFile('a.txt', 'alpha'), textFile('b.txt', 'beta')], laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    expect((await listAttachments(id, phone)).map((file) => file.name)).toEqual(['a.txt', 'b.txt'])
    await removeAttachment(await firstFileId(id, laptop), laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    expect((await listAttachments(id, phone)).map((file) => file.name)).toEqual(['b.txt'])
    expect(await phone.attachmentData.count()).toBe(1)
  })
})

describe('merging the same backup twice', () => {
  it('plans no writes the second time', async () => {
    const id = await createTask({ title: 'Report' }, laptop)
    await updateTask(id, { priority: 2 }, laptop)
    const backup = await exportFrom(laptop)
    await importVault(backup, 'merge', phone)
    const plan = planMerge(backup.manifest, await localState(phone))
    expect([plan.tasks, plan.projects, plan.addAttachments, plan.removeAttachments]).toEqual([[], [], [], []])
  })
})

describe('keeping subtasks in their parent project', () => {
  it('moves a subtask created on one device to the project its parent moved to on another', async () => {
    const home = await createProject({ name: 'Home', color: 'blue' }, laptop)
    const work = await createProject({ name: 'Work', color: 'red' }, laptop)
    const parent = await createTask({ title: 'Parent', projectId: home }, laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    await updateTask(parent, { projectId: work }, laptop)
    const child = await createTask({ title: 'Child made on phone', parentId: parent }, phone)
    expect((await phone.tasks.get(child))?.projectId).toBe(home)
    await importVault(await exportFrom(phone), 'merge', laptop)
    const merged = await laptop.tasks.bulkGet([parent, child])
    expect(merged.map((task) => task?.projectId)).toEqual([work, work])
  })
})

describe('merging deletions', () => {
  it('erases local files and subtasks of a task deleted forever in the backup', async () => {
    const parent = await createTask({ title: 'Parent' }, laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    await createTask({ title: 'Child made on phone', parentId: parent }, phone)
    await addAttachments(parent, [textFile('late.txt', 'late')], phone)
    await purgeTasks([parent], laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    const live = (await phone.tasks.toArray()).filter((task) => task.deleted === undefined)
    expect(live).toEqual([])
    expect(await phone.attachments.count()).toBe(0)
    expect(await phone.attachmentData.count()).toBe(0)
  })
})

describe('replacing with a backup', () => {
  it('replaces everything and can undo the import exactly', async () => {
    await createProject({ name: 'Phone project', color: 'red' }, phone)
    const kept = await createTask({ title: 'Phone task' }, phone)
    await createTask({ title: 'Laptop task' }, laptop)
    const before = await exportFrom(phone)
    await importVault(await exportFrom(laptop), 'replace', phone)
    expect(await titles(phone)).toEqual(['Laptop task'])
    expect(await phone.projects.count()).toBe(0)
    expect(await phone.meta.get('importUndoAt')).toBeDefined()
    expect((await phone.meta.get('importUndo'))?.value).toBeInstanceOf(ArrayBuffer)
    expect(await undoImport(phone)).toBe(true)
    const after = await exportFrom(phone)
    expect(after.manifest).toEqual(before.manifest)
    expect(await phone.tasks.get(kept)).toBeDefined()
    expect(await undoImport(phone)).toBe(false)
  })

  it('can discard the undo copy', async () => {
    await importVault(await exportFrom(laptop), 'merge', phone)
    await discardUndo(phone)
    expect(await phone.meta.get('importUndo')).toBeUndefined()
  })
})
