import { describe, expect, it } from 'vitest'
import { parseRecoveryState } from './recovery-store'

describe('stored recovery key', () => {
  it('treats keys from the first backup format as outdated', () => {
    const legacy = JSON.stringify({ id: '0123456789abcdef', publicKey: 'AAAA', createdAt: 1 })
    expect(parseRecoveryState(legacy)).toEqual({ info: null, outdated: true })
    expect(parseRecoveryState(null)).toEqual({ info: null, outdated: false })
  })

  it('reads hybrid keys', () => {
    const stored = JSON.stringify({ v: 2, id: '0123456789abcdef', ec: 'AQID', kem: 'BAUG', createdAt: 7 })
    expect(parseRecoveryState(stored)).toEqual({
      info: {
        id: '0123456789abcdef',
        publicKey: { ec: new Uint8Array([1, 2, 3]), kem: new Uint8Array([4, 5, 6]) },
        createdAt: 7,
      },
      outdated: false,
    })
  })
})
