import { lazy } from 'react'

export const LazyNewTaskDialog = lazy(async () => ({
  default: (await import('@/features/tasks/new-task/new-task-dialog')).NewTaskDialog,
}))

export const LazyNewProjectDialog = lazy(async () => ({
  default: (await import('@/features/projects/new-project-dialog')).NewProjectDialog,
}))

export const LazyTaskDetail = lazy(async () => ({
  default: (await import('@/features/tasks/detail/task-detail')).TaskDetail,
}))
