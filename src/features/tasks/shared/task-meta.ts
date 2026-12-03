import type { TaskStatus } from '@/db/types'

export const STATUS_BADGE_CLASS: Record<TaskStatus, string> = {
  todo: 'bg-status-todo-bg text-status-todo-fg',
  doing: 'bg-status-doing-bg text-status-doing-fg',
  review: 'bg-status-review-bg text-status-review-fg',
  done: 'bg-status-done-bg text-status-done-fg',
}

export const STATUS_DOT_CLASS: Record<TaskStatus, string> = {
  todo: 'bg-status-todo-dot',
  doing: 'bg-status-doing-dot',
  review: 'bg-status-review-dot',
  done: 'bg-status-done-dot',
}

export const STATUS_SELECT_CLASS: Record<TaskStatus, string> = {
  todo: 'dark:bg-status-todo-bg dark:hover:bg-status-todo-bg',
  doing: 'dark:bg-status-doing-bg dark:hover:bg-status-doing-bg',
  review: 'dark:bg-status-review-bg dark:hover:bg-status-review-bg',
  done: 'dark:bg-status-done-bg dark:hover:bg-status-done-bg',
}
