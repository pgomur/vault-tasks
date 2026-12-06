import { afterEach, describe, expect, it, vi } from 'vitest'
import { createSignal, readStored, writeStored } from './stored-value'

function memoryStorage(): Pick<Storage, 'getItem' | 'setItem' | 'removeItem'> {
  const items = new Map<string, string>()
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => {
      items.set(key, value)
    },
    removeItem: (key) => {
      items.delete(key)
    },
  }
}

function blocked(): never {
  throw new Error('blocked')
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('stored values', () => {
  it('writes, reads and removes a key', () => {
    vi.stubGlobal('localStorage', memoryStorage())
    expect(writeStored('test:key', 'a')).toBe(true)
    expect(readStored('test:key')).toBe('a')
    expect(writeStored('test:key', null)).toBe(true)
    expect(readStored('test:key')).toBeNull()
  })

  it('falls back quietly when storage is blocked', () => {
    vi.stubGlobal('localStorage', { getItem: blocked, setItem: blocked, removeItem: blocked })
    expect(readStored('test:key')).toBeNull()
    expect(writeStored('test:key', 'a')).toBe(false)
  })

  it('notifies subscribers until they leave', () => {
    const signal = createSignal(1)
    let calls = 0
    const leave = signal.subscribe(() => {
      calls += 1
    })
    signal.set(2)
    expect(signal.get()).toBe(2)
    expect(calls).toBe(1)
    leave()
    signal.set(3)
    expect(calls).toBe(1)
  })
})
