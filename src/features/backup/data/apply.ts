import { Dexie } from 'dexie'
import { db, type VaultDB } from '@/db/db'
import type { Attachment } from '@/db/types'
import type { ParsedPayload } from './payload'
import { type LocalState, planMerge } from './plan'

export type ImportMode = 'merge' | 'replace'

async function putOne(database: VaultDB, parsed: ParsedPayload, id: string): Promise<void> {
  const blob = parsed.data.get(id)
  const data = blob === undefined ? new ArrayBuffer(0) : await Dexie.waitFor(blob.arrayBuffer())
  await database.attachmentData.put({ id, data })
}

function putData(database: VaultDB, parsed: ParsedPayload, attachments: readonly Attachment[]): Promise<void> {
  return attachments
    .filter((attachment) => attachment.deleted === undefined)
    .reduce<Promise<void>>(async (previous, attachment) => {
      await previous
      await putOne(database, parsed, attachment.id)
    }, Promise.resolve())
}

function stripBytes(parsed: ParsedPayload): Attachment[] {
  return parsed.manifest.attachments.map(({ bytes: _bytes, ...attachment }) => attachment)
}

function tables(database: VaultDB) {
  return [database.tasks, database.projects, database.attachments, database.attachmentData, database.meta]
}

export async function replaceAll(parsed: ParsedPayload, database: VaultDB, before: () => Promise<void>): Promise<void> {
  const attachments = stripBytes(parsed)
  await database.transaction('rw', tables(database), async () => {
    await before()
    await Promise.all([
      database.tasks.clear(),
      database.projects.clear(),
      database.attachments.clear(),
      database.attachmentData.clear(),
    ])
    await database.tasks.bulkAdd(parsed.manifest.tasks)
    await database.projects.bulkAdd(parsed.manifest.projects)
    await database.attachments.bulkAdd(attachments)
    await putData(database, parsed, attachments)
  })
}

export async function localState(database: VaultDB = db): Promise<LocalState> {
  const [tasks, projects, attachments] = await Promise.all([
    database.tasks.toArray(),
    database.projects.toArray(),
    database.attachments.toArray(),
  ])
  return {
    tasks: new Map(tasks.map((task) => [task.id, task])),
    projects: new Map(projects.map((project) => [project.id, project])),
    attachments: new Map(attachments.map((attachment) => [attachment.id, attachment])),
  }
}

export async function mergeAll(parsed: ParsedPayload, database: VaultDB, before: () => Promise<void>): Promise<void> {
  const removedAt = new Map(parsed.manifest.attachments.map((file) => [file.id, file.deleted]))
  await database.transaction('rw', tables(database), async () => {
    await before()
    const plan = planMerge(parsed.manifest, await localState(database))
    await database.tasks.bulkPut(plan.tasks)
    await database.projects.bulkPut(plan.projects)
    await database.attachments.bulkPut(plan.addAttachments)
    await putData(database, parsed, plan.addAttachments)
    await Promise.all(
      plan.removeAttachments.map((id) => database.attachments.update(id, { deleted: removedAt.get(id) ?? 0 })),
    )
    await database.attachmentData.bulkDelete([...plan.removeAttachments, ...plan.purgeAttachments])
    await database.attachments.bulkDelete(plan.purgeAttachments)
  })
}
