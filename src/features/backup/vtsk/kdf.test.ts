import { describe, expect, it } from 'vitest'
import { KDF_FLOOR } from './constants'
import { calibrateKdf, deriveSecret, isKdfAllowed, iterationsFor } from './kdf'

describe('argon2id', () => {
  it('matches the libargon2 reference output', async () => {
    const out = await deriveSecret('password', new TextEncoder().encode('somesalt'), { m: 256, t: 2, p: 1 })
    expect([...out].map((value) => value.toString(16).padStart(2, '0')).join('')).toBe(
      '9dfeb910e80bad0311fee20f9c0e2b12c17987b4cac90c2ef54d5b3021c68bfe',
    )
  })

  it('calibrates to about two seconds with 256 MiB without going under the floor', async () => {
    expect(KDF_FLOOR).toEqual({ m: 256 * 1024, t: 3, p: 1 })
    expect(iterationsFor(2000)).toBe(KDF_FLOOR.t)
    expect(iterationsFor(400)).toBe(5)
    expect(iterationsFor(1)).toBe(12)
    let clock = 0
    const params = await calibrateKdf(() => {
      clock += 250
      return clock
    })
    expect(params).toEqual({ m: KDF_FLOOR.m, t: 8, p: 1 })
  })

  it('refuses absurd parameters from a file', () => {
    expect(isKdfAllowed({ m: 4 * 1024 * 1024, t: 3, p: 1 })).toBe(false)
    expect(isKdfAllowed({ m: 64, t: 0, p: 1 })).toBe(false)
    expect(isKdfAllowed(KDF_FLOOR)).toBe(true)
  })
})
