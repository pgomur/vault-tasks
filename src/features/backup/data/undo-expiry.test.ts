import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { addAttachments, removeAttachment } from '@/db/attachments'
import type { VaultDB } from '@/db/db'
import { createTask } from '@/db/tasks'
import { importVault } from './import'
import { changesSince, expireImportUndo, UNDO_DAYS, undoExpiresAt } from './undo-expiry'
import { exportFrom, firstFileId, freshDb, textFile } from './test-db'

const DAY = 86_400_000
let laptop: VaultDB
let phone: VaultDB

beforeEach(() => {
  laptop = freshDb()
  phone = freshDb()
})

afterEach(async () => {
  await Promise.all([laptop.delete(), phone.delete()])
})

async function importedAt(database: VaultDB): Promise<number> {
  const entry = await database.meta.get('importUndoAt')
  return Number(entry?.value)
}

describe('undo import', () => {
  it(`expires after ${UNDO_DAYS} days`, async () => {
    await importVault(await exportFrom(laptop), 'merge', phone)
    const at = await importedAt(phone)
    expect(undoExpiresAt(at)).toBe(at + UNDO_DAYS * DAY)
    await expireImportUndo(at + UNDO_DAYS * DAY - 1, phone)
    expect(await phone.meta.get('importUndo')).toBeDefined()
    await expireImportUndo(at + UNDO_DAYS * DAY, phone)
    expect(await phone.meta.get('importUndo')).toBeUndefined()
    expect(await phone.meta.get('importUndoAt')).toBeUndefined()
  })

  it('counts only the changes made after importing', async () => {
    const report = await createTask({ title: 'Report' }, laptop)
    await addAttachments(report, [textFile('a.txt', 'alpha'), textFile('b.txt', 'beta')], laptop)
    await importVault(await exportFrom(laptop), 'merge', phone)
    await removeAttachment(await firstFileId(report, laptop), laptop)
    await new Promise((resolve) => {
      setTimeout(resolve, 5)
    })
    await importVault(await exportFrom(laptop), 'merge', phone)
    const at = await importedAt(phone)
    expect(await changesSince(at, phone)).toBe(0)
    await new Promise((resolve) => {
      setTimeout(resolve, 5)
    })
    await createTask({ title: 'After import' }, phone)
    await removeAttachment(await firstFileId(report, phone), phone)
    expect(await changesSince(at, phone)).toBe(2)
  })
})
