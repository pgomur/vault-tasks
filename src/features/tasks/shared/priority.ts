import type { Priority } from '@/db/types'

export const PRIORITY_OPTIONS: readonly Priority[] = [0, 3, 2, 1]

export const NO_PROJECT = 'none'

export function parsePriority(value: string): Priority | null {
  return PRIORITY_OPTIONS.find((priority) => String(priority) === value) ?? null
}

export interface PriorityNames {
  high: string
  medium: string
  low: string
}

export function priorityLabel(priority: Priority, noneLabel: string, names: PriorityNames): string {
  if (priority === 1) {
    return names.high
  }
  if (priority === 2) {
    return names.medium
  }
  return priority === 3 ? names.low : noneLabel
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
