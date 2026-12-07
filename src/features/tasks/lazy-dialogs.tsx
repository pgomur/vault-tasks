import { lazy } from 'react'

export const LazyNewTaskDialog = lazy(async () => ({
  default: (await import('@/features/tasks/new-task/new-task-dialog')).NewTaskDialog,
}))

export const LazyProjectDialog = lazy(async () => ({
  default: (await import('@/features/projects/project-dialog')).ProjectDialog,
}))

export const LazyTaskDetail = lazy(async () => ({
  default: (await import('@/features/tasks/detail/task-detail')).TaskDetail,
}))

export const LazyDetailDrawer = lazy(async () => ({
  default: (await import('@/features/tasks/detail/detail-drawer')).DetailDrawer,
}))
