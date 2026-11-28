import { KEY_PREFIX_LENGTH } from '@/db/task-ids'

export function toHex(id: string): string {
  return id.replaceAll('-', '').toUpperCase()
}

function sharedLength(a: string, b: string): number {
  let length = 0
  while (length < a.length && a[length] === b[length]) {
    length += 1
  }
  return length
}

export function lowerBound(sorted: readonly string[], value: string): number {
  let low = 0
  let high = sorted.length
  while (low < high) {
    const middle = (low + high) >>> 1
    if ((sorted[middle] ?? '') < value) {
      low = middle + 1
    } else {
      high = middle
    }
  }
  return low
}

export function insertSorted(sorted: string[], value: string): void {
  const index = lowerBound(sorted, value)
  if (sorted[index] !== value) {
    sorted.splice(index, 0, value)
  }
}

export function keyFromSorted(sortedHex: readonly string[], id: string): string {
  const hex = toHex(id)
  const index = lowerBound(sortedHex, hex)
  const previous = sortedHex[index - 1]
  const next = sortedHex[sortedHex[index] === hex ? index + 1 : index]
  const shared = Math.max(
    previous === undefined ? 0 : sharedLength(previous, hex),
    next === undefined ? 0 : sharedLength(hex, next),
  )
  return `VT-${hex.slice(0, Math.max(KEY_PREFIX_LENGTH, shared + 1))}`
}

export function taskKey(id: string): string {
  return `VT-${toHex(id).slice(0, KEY_PREFIX_LENGTH)}`
}

export function taskKeys(ids: readonly string[]): Map<string, string> {
  const sorted = ids.map((id) => toHex(id)).toSorted()
  return new Map(ids.map((id) => [id, keyFromSorted(sorted, id)]))
}

export function parseKeyQuery(query: string): string | null {
  const match = /^vt-?([0-9a-f]+)$/iu.exec(query.trim())
  return match?.[1]?.toUpperCase() ?? null
}

export function idMatchesKey(id: string, keyHex: string): boolean {
  return toHex(id).startsWith(keyHex)
}
