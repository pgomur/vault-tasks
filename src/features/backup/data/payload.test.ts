import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import type { VaultDB } from '@/db/db'
import { addAttachments, removeAttachment } from '@/db/attachments'
import { createProject } from '@/db/projects'
import { createTask } from '@/db/tasks'
import { concatBytes, u32, utf8 } from '../vtsk/bytes'
import { type ParsedPayload, parsePayload } from './payload'
import { exportFrom, firstFileId, freshDb, textFile } from './test-db'

let database: VaultDB

beforeEach(() => {
  database = freshDb()
})

afterEach(async () => {
  await database.delete()
})

function manifest(value: unknown, extra = 0): Blob {
  const json = utf8(JSON.stringify(value))
  return new Blob([concatBytes([utf8('VTDB'), u32(json.length), json, new Uint8Array(extra)])])
}

async function describeFiles(parsed: ParsedPayload): Promise<Array<[string, number, string]>> {
  const rows = await Promise.all(
    parsed.manifest.attachments.map(async (item): Promise<[string, number, string]> => [
      item.name,
      item.bytes,
      (await parsed.data.get(item.id)?.text()) ?? '',
    ]),
  )
  return rows.toSorted((a, b) => a[0].localeCompare(b[0]))
}

describe('backup payload', () => {
  it('round-trips tasks, projects, files and removed files', async () => {
    const projectId = await createProject({ name: 'Home', color: 'blue' }, database)
    const taskId = await createTask({ title: 'Paint', projectId }, database)
    await addAttachments(taskId, [textFile('a.txt', 'alpha'), textFile('b.txt', 'beta')], database)
    await removeAttachment(await firstFileId(taskId, database), database)
    const parsed = await exportFrom(database)
    expect(parsed.manifest.tasks.map((task) => task.title)).toEqual(['Paint'])
    expect(parsed.manifest.projects.map((project) => project.name)).toEqual(['Home'])
    expect(await describeFiles(parsed)).toEqual([
      ['a.txt', 0, ''],
      ['b.txt', 4, 'beta'],
    ])
  })

  it('rejects garbage, invalid manifests and mismatched file data', async () => {
    const valid = { format: 1, exportedAt: 1, tasks: [], projects: [], attachments: [] }
    await expect(parsePayload(new Blob(['nope']))).rejects.toThrow('corrupt')
    await expect(parsePayload(manifest({ ...valid, tasks: [{ id: 'x' }] }))).rejects.toThrow('corrupt')
    await expect(parsePayload(manifest(valid, 3))).rejects.toThrow('corrupt')
    await expect(parsePayload(manifest(valid))).resolves.toHaveProperty('manifest.format', 1)
  })
})
