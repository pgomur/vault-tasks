import type { VaultDB } from './db'
import type { Task } from './types'

type Listener = (database: VaultDB, tasks: readonly Task[]) => void

const listeners = new Set<Listener>()

export function onTasksWritten(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function emitTasksWritten(database: VaultDB, tasks: readonly Task[]): void {
  for (const listener of listeners) {
    listener(database, tasks)
  }
}
