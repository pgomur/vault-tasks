import type { Task } from '@/db/types'
import { idMatchesKey } from '@/features/tasks/keys/task-key'

export function normalizeSearch(text: string): string {
  return text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

export function matchesSearch(task: Task, needle: string, keyHex: string | null): boolean {
  if (keyHex !== null && idMatchesKey(task.id, keyHex)) {
    return true
  }
  return normalizeSearch(task.title).includes(needle) || normalizeSearch(task.notes).includes(needle)
}
