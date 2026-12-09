import { db, type VaultDB } from '@/db/db'
import type { Attachment, AttachmentData } from '@/db/types'
import type { ParsedPayload } from './payload'
import { type LocalState, planMerge } from './plan'

export type ImportMode = 'merge' | 'replace'

function loadData(parsed: ParsedPayload, attachments: readonly Attachment[]): Promise<AttachmentData[]> {
  const live = attachments.filter((attachment) => attachment.deleted === undefined)
  return Promise.all(
    live.map(async (attachment) => ({
      id: attachment.id,
      data: (await parsed.data.get(attachment.id)?.arrayBuffer()) ?? new ArrayBuffer(0),
    })),
  )
}

function stripBytes(parsed: ParsedPayload): Attachment[] {
  return parsed.manifest.attachments.map(({ bytes: _bytes, ...attachment }) => attachment)
}

function tables(database: VaultDB) {
  return [database.tasks, database.projects, database.attachments, database.attachmentData, database.meta]
}

export async function replaceAll(parsed: ParsedPayload, database: VaultDB, before: () => Promise<void>): Promise<void> {
  const attachments = stripBytes(parsed)
  const data = await loadData(parsed, attachments)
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
    await database.attachmentData.bulkAdd(data)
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
  const data = await loadData(parsed, stripBytes(parsed))
  const byId = new Map(data.map((item) => [item.id, item]))
  const removedAt = new Map(parsed.manifest.attachments.map((file) => [file.id, file.deleted]))
  await database.transaction('rw', tables(database), async () => {
    await before()
    const plan = planMerge(parsed.manifest, await localState(database))
    await database.tasks.bulkPut(plan.tasks)
    await database.projects.bulkPut(plan.projects)
    await database.attachments.bulkPut(plan.addAttachments)
    await database.attachmentData.bulkPut(
      plan.addAttachments.map(
        (attachment) => byId.get(attachment.id) ?? { id: attachment.id, data: new ArrayBuffer(0) },
      ),
    )
    await Promise.all(
      plan.removeAttachments.map((id) => database.attachments.update(id, { deleted: removedAt.get(id) ?? 0 })),
    )
    await database.attachmentData.bulkDelete([...plan.removeAttachments, ...plan.purgeAttachments])
    await database.attachments.bulkDelete(plan.purgeAttachments)
  })
}
