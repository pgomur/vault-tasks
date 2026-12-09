import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addAttachments, removeAttachment } from '@/db/attachments'
import type { VaultDB } from '@/db/db'
import { createProject, updateProject } from '@/db/projects'
import { createTask } from '@/db/tasks'
import { trashTasks } from '@/db/trash'
import { summarizeExport } from './export-summary'
import { firstFileId, freshDb, textFile } from './test-db'

let database: VaultDB

beforeEach(() => {
  database = freshDb()
})

afterEach(async () => {
  await database.delete()
})

describe('export summary', () => {
  it('counts what the backup will contain', async () => {
    const projectId = await createProject({ name: 'Home', color: 'blue' }, database)
    await updateProject(await createProject({ name: 'Old', color: 'red' }, database), { archivedAt: 1 }, database)
    const parent = await createTask({ title: 'Paint', projectId }, database)
    await createTask({ title: 'Buy brushes', parentId: parent }, database)
    await trashTasks([await createTask({ title: 'Gone' }, database)], database)
    await addAttachments(parent, [textFile('a.txt', 'alpha'), textFile('b.txt', 'beta')], database)
    await removeAttachment(await firstFileId(parent, database), database)
    const summary = summarizeExport({
      tasks: await database.tasks.toArray(),
      projects: await database.projects.toArray(),
      attachments: await database.attachments.toArray(),
    })
    expect(summary).toMatchObject({
      tasks: 1,
      subtasks: 1,
      trashed: 1,
      projects: 2,
      archived: 1,
      files: 1,
      fileBytes: 4,
    })
  })
})
