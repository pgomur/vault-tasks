import type { EntityTable } from 'dexie'
import type { Task } from './types'

export const KEY_PREFIX_LENGTH = 6

const PREFIX_SPACE = 16 ** KEY_PREFIX_LENGTH
const FIRST_PREFIX = '0'.repeat(KEY_PREFIX_LENGTH)
const PAGE_SIZE = 64

export type GapScan = { kind: 'found'; prefix: string } | { kind: 'continue'; from: string } | { kind: 'overflow' }

export function idPrefix(id: string): string {
  return id.slice(0, KEY_PREFIX_LENGTH).toLowerCase()
}

function increment(prefix: string): string | null {
  const next = Number.parseInt(prefix, 16) + 1
  return next >= PREFIX_SPACE ? null : next.toString(16).padStart(KEY_PREFIX_LENGTH, '0')
}

export function scanForGap(start: string, sortedIds: readonly string[], lastPage: boolean): GapScan {
  let candidate: string | null = start
  for (const id of sortedIds) {
    const prefix = idPrefix(id)
    if (prefix > candidate) {
      return { kind: 'found', prefix: candidate }
    }
    if (prefix === candidate) {
      candidate = increment(candidate)
      if (candidate === null) {
        return { kind: 'overflow' }
      }
    }
  }
  return lastPage ? { kind: 'found', prefix: candidate } : { kind: 'continue', from: candidate }
}

async function searchFreePrefix(table: EntityTable<Task, 'id'>, start: string, wrapped: boolean): Promise<string> {
  const ids = await table.where(':id').aboveOrEqual(start).limit(PAGE_SIZE).primaryKeys()
  const scan = scanForGap(start, ids, ids.length < PAGE_SIZE)
  if (scan.kind === 'found') {
    return scan.prefix
  }
  if (scan.kind === 'continue') {
    return searchFreePrefix(table, scan.from, wrapped)
  }
  if (wrapped) {
    throw new Error('No free key prefixes left for new tasks')
  }
  return searchFreePrefix(table, FIRST_PREFIX, true)
}

export async function allocateTaskId(
  table: EntityTable<Task, 'id'>,
  random: string = crypto.randomUUID(),
): Promise<string> {
  const prefix = await searchFreePrefix(table, idPrefix(random), false)
  return prefix + random.slice(KEY_PREFIX_LENGTH)
}
