import { noop } from '@/lib/noop'

export interface Deferred {
  promise: Promise<void>
  resolve: () => void
}

export function deferred(): Deferred {
  const gate = { open: noop }
  const promise = new Promise<void>((resolve) => {
    gate.open = resolve
  })
  return {
    promise,
    resolve: () => {
      gate.open()
    },
  }
}
