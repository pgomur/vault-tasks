import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { addAttachments, removeAttachment } from '@/db/attachments'
import type { VaultDB } from '@/db/db'
import { createProject } from '@/db/projects'
import { createTask, updateTask } from '@/db/tasks'
import { purgeTasks } from '@/db/trash'
import { localState } from './apply'
import { importVault } from './import'
import { buildPreviews } from './preview'
import { exportFrom, firstFileId, freshDb, textFile } from './test-db'

let laptop: VaultDB
let phone: VaultDB
let clock = 5_000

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

function titles(records: ReadonlyArray<{ title: string }>): string[] {
  return records.map((record) => record.title).toSorted()
}

describe('import preview', () => {
  it('lists what a merge adds, changes and removes', async () => {
    const shared = await createTask({ title: 'Shared' }, laptop)
    const doomed = await createTask({ title: 'Doomed' }, laptop)
    const report = await createTask({ title: 'Report' }, laptop)
    await addAttachments(report, [textFile('a.txt', 'alpha')], laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    await updateTask(shared, { status: 'done', dueDate: '2026-12-24' }, laptop)
    await purgeTasks([doomed], laptop)
    await removeAttachment(await firstFileId(report, laptop), laptop)
    await createTask({ title: 'Fresh' }, laptop)
    await createProject({ name: 'Garden', color: 'green' }, laptop)
    const backup = await exportFrom(laptop)
    const preview = buildPreviews(backup.manifest, await localState(phone)).merge
    expect(titles(preview.tasks.added)).toEqual(['Fresh'])
    expect(preview.tasks.updated.map((change) => [change.record.title, change.fields])).toEqual([
      ['Shared', ['status', 'dueDate']],
    ])
    expect(titles(preview.tasks.removed)).toEqual(['Doomed'])
    expect(preview.projects.added.map((project) => project.name)).toEqual(['Garden'])
    expect(preview.files.removed.map((file) => file.name)).toEqual(['a.txt'])
  })

  it('lists what a replace adds, overwrites and loses', async () => {
    const shared = await createTask({ title: 'Shared' }, laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    await createTask({ title: 'Only laptop' }, laptop)
    await updateTask(shared, { title: 'Shared, edited on phone' }, phone)
    await createTask({ title: 'Only phone' }, phone)
    const preview = buildPreviews((await exportFrom(laptop)).manifest, await localState(phone)).replace
    expect(titles(preview.tasks.added)).toEqual(['Only laptop'])
    expect(preview.tasks.updated.map((change) => [change.record.title, change.fields])).toEqual([['Shared', ['title']]])
    expect(titles(preview.tasks.removed)).toEqual(['Only phone'])
  })
})
