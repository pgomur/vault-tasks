import type { Priority } from '@/db/types'

export const PRIORITY_OPTIONS: readonly Priority[] = [0, 3, 2, 1]

export function priorityLabel(priority: Priority, noneLabel: string): string {
  return priority === 0 ? noneLabel : `P${priority}`
}

export function priorityTextClass(priority: Priority): string {
  if (priority === 1) {
    return 'text-warning'
  }
  if (priority === 2) {
    return 'text-brand'
  }
  return 'text-muted-foreground'
}
