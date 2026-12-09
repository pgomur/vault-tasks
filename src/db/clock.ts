import { readStored, writeStored } from '@/lib/stored-value'

const CLOCK_KEY = 'vault-tasks:clock'
export const MAX_CLOCK_DRIFT_MS = 24 * 60 * 60 * 1000
let memory = 0

function lastTick(): number {
  const stored = Number(readStored(CLOCK_KEY))
  return Math.max(memory, Number.isFinite(stored) ? stored : 0)
}

function remember(tick: number): void {
  memory = tick
  writeStored(CLOCK_KEY, String(tick))
}

export function nextTick(now: number = Date.now()): number {
  const tick = Math.max(now, lastTick() + 1)
  remember(tick)
  return tick
}

export function observeTick(seen: number, now: number = Date.now()): void {
  const bounded = Math.min(seen, now + MAX_CLOCK_DRIFT_MS)
  if (bounded > lastTick()) {
    remember(bounded)
  }
}
