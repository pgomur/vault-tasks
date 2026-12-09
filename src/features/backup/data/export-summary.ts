import type { Attachment, Project, Task } from '@/db/types'

export interface ExportSummary {
  tasks: number
  subtasks: number
  trashed: number
  projects: number
  archived: number
  files: number
  fileBytes: number
}

interface VaultRecords {
  tasks: readonly Task[]
  projects: readonly Project[]
  attachments: readonly Attachment[]
}

export function summarizeExport({ tasks, projects, attachments }: VaultRecords): ExportSummary {
  const liveTasks = tasks.filter((task) => task.deleted === undefined)
  const active = liveTasks.filter((task) => task.trashedAt === null)
  const liveProjects = projects.filter((project) => project.deleted === undefined)
  const files = attachments.filter((attachment) => attachment.deleted === undefined)
  const fileBytes = files.reduce((sum, attachment) => sum + attachment.size, 0)
  return {
    tasks: active.filter((task) => task.parentId === null).length,
    subtasks: active.filter((task) => task.parentId !== null).length,
    trashed: liveTasks.length - active.length,
    projects: liveProjects.length,
    archived: liveProjects.filter((project) => project.archivedAt !== null).length,
    files: files.length,
    fileBytes,
  }
}
