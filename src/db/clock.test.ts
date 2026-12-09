import { describe, expect, it } from 'vitest'
import { MAX_CLOCK_DRIFT_MS, nextTick, observeTick } from './clock'

describe('hybrid logical clock', () => {
  it('never goes backwards even if the system clock does', () => {
    const first = nextTick(10_000_000)
    const second = nextTick(5_000_000)
    expect(second).toBeGreaterThan(first)
  })

  it('jumps past stamps seen in an imported backup', () => {
    const now = nextTick() + 1000
    observeTick(now + 60_000, now)
    expect(nextTick(now)).toBeGreaterThan(now + 60_000)
  })

  it('ignores stamps too far in the future', () => {
    const now = nextTick() + 1000
    observeTick(now + 10 * MAX_CLOCK_DRIFT_MS, now)
    expect(nextTick(now)).toBeLessThanOrEqual(now + MAX_CLOCK_DRIFT_MS + 1)
  })
})
