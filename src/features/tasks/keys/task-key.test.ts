import { describe, expect, it } from 'vitest'
import { idMatchesKey, keyFromSorted, parseKeyQuery, taskKey, toHex } from './task-key'

function keysOf(ids: readonly string[]): string[] {
  const sorted = ids.map((id) => toHex(id)).toSorted()
  return ids.map((id) => keyFromSorted(sorted, id))
}

describe('task key', () => {
  it('uses the first six characters of the id in upper case', () => {
    expect(taskKey('3f9a2c1d-0b4e-4c8a-9d2f-1a2b3c4d5e6f')).toBe('VT-3F9A2C')
  })

  it('only lengthens keys that share a prefix, like git short hashes', () => {
    const keys = keysOf([
      '3f9a2c4d-0000-4000-8000-000000000001',
      '3f9a2cbd-0000-4000-8000-000000000002',
      'aa0000aa-0000-4000-8000-000000000003',
    ])
    expect(keys).toEqual(['VT-3F9A2C4', 'VT-3F9A2CB', 'VT-AA0000'])
  })

  it('crosses the UUID hyphen when needed', () => {
    const keys = keysOf(['3f9a2c4d-1000-4000-8000-000000000001', '3f9a2c4d-2000-4000-8000-000000000002'])
    expect(keys).toEqual(['VT-3F9A2C4D1', 'VT-3F9A2C4D2'])
  })
})

describe('key uniqueness', () => {
  it('never repeats a key, even with hundreds of forced prefix collisions', () => {
    const ids = Array.from({ length: 5000 }, () => crypto.randomUUID())
    const forced = ids.slice(0, 500).map((id) => `3f9a2c${id.slice(6)}`)
    const keys = keysOf([...ids, ...forced])
    expect(new Set(keys).size).toBe(keys.length)
    expect(keys.every((key) => key.length >= 9)).toBe(true)
  })
})

describe('search by key', () => {
  it('recognises keys with or without prefix and in lower case', () => {
    expect(parseKeyQuery('VT-3F9A2C')).toBe('3F9A2C')
    expect(parseKeyQuery('vt3f9a2c')).toBe('3F9A2C')
    expect(parseKeyQuery('plumber')).toBeNull()
  })

  it('an old six-character key still finds the task after it grows', () => {
    expect(idMatchesKey('3f9a2c4d-0000-4000-8000-000000000001', '3F9A2C')).toBe(true)
  })
})
