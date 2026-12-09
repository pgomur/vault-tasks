import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { MAX_ATTACHMENT_BYTES, addAttachments, attachmentBlob, listAttachments, removeAttachment } from './attachments'
import { VaultDB } from './db'
import { createTask } from './tasks'
import { purgeTask } from './trash'

let database: VaultDB

beforeEach(() => {
  database = new VaultDB(`test-${crypto.randomUUID()}`)
})

afterEach(async () => {
  await database.delete()
})

function file(name: string, text: string, size = text.length): Parameters<typeof addAttachments>[1][number] {
  return {
    name,
    type: 'text/plain',
    size,
    arrayBuffer: () => Promise.resolve(new TextEncoder().encode(text).buffer),
  }
}

function only<T>(items: readonly T[]): T {
  const [item] = items
  if (item === undefined || items.length !== 1) {
    throw new Error('Expected exactly one item')
  }
  return item
}

describe('attachments', () => {
  it('stores files under their task and rejects files over the limit', async () => {
    const id = await createTask({ title: 'Report' }, database)
    const result = await addAttachments(
      id,
      [file('a.txt', 'hello'), file('huge.bin', '', MAX_ATTACHMENT_BYTES + 1), file('b.txt', 'bye')],
      database,
    )
    expect(result).toEqual({ added: 2, tooLarge: ['huge.bin'] })
    const list = await listAttachments(id, database)
    expect(list.map((item) => [item.name, item.size])).toEqual([
      ['a.txt', 5],
      ['b.txt', 3],
    ])
    const first = only(list.slice(0, 1))
    const blob = await attachmentBlob(first, database)
    expect(await blob?.text()).toBe('hello')
    await removeAttachment(first.id, database)
    expect(await listAttachments(id, database)).toHaveLength(1)
    expect(await database.attachmentData.count()).toBe(1)
    expect((await database.attachments.get(first.id))?.deleted).toEqual(expect.any(Number))
  })

  it('does not attach to missing tasks and removes files when the task is deleted', async () => {
    expect(await addAttachments('missing', [file('a.txt', 'x')], database)).toEqual({ added: 0, tooLarge: [] })
    const id = await createTask({ title: 'Report' }, database)
    await addAttachments(id, [file('a.txt', 'x')], database)
    await purgeTask(id, database)
    expect(await database.attachments.count()).toBe(0)
    expect(await database.attachmentData.count()).toBe(0)
  })
})
