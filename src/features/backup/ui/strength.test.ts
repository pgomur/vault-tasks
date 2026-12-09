import { describe, expect, it } from 'vitest'
import { backupFileName } from './save-target'
import { loadStrengthKit, makePassphrase } from './strength'

describe('password strength', () => {
  it('scores common passwords low and suggested passphrases high', async () => {
    const kit = await loadStrengthKit()
    expect(kit.score('password')).toBe(0)
    expect(kit.score('contraseña123')).toBeLessThan(3)
    const phrase = kit.passphrase()
    expect(phrase.split('-')).toHaveLength(6)
    expect(kit.score(phrase)).toBeGreaterThanOrEqual(3)
  })

  it('builds passphrases only from the given words', () => {
    expect(makePassphrase(['a', 'b'], 8)).toMatch(/^[ab](?:-[ab]){7}$/u)
  })

  it('names backup files by local date', () => {
    expect(backupFileName(new Date(2026, 0, 5, 23, 59))).toBe('vault-tasks-2026-01-05.vtsk')
  })
})
