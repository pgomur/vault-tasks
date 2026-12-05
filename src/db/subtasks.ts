import { db, type VaultDB } from './db'
import { createTask } from './tasks'
import type { Task } from './types'

export const MAX_SUBTASK_LENGTH = 500

export function addSubtask(parentId: string, title: string, database: VaultDB = db): Promise<string | null> {
  const text = title.trim().slice(0, MAX_SUBTASK_LENGTH)
  if (text === '') {
    return Promise.resolve(null)
  }
  return createTask({ title: text, parentId }, database)
}

export function subtaskProgress(children: readonly Task[]): { done: number; total: number } {
  return { done: children.filter((child) => child.status === 'done').length, total: children.length }
}
