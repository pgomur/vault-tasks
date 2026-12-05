import { Dexie, type EntityTable, type Transaction } from 'dexie'
import { convertChecklists } from './migrate-subtasks'
import type { Attachment, AttachmentData, MetaEntry, Project, Task } from './types'

async function addTypeAndCreation(tx: Transaction): Promise<void> {
  await tx
    .table<Task>('tasks')
    .toCollection()
    .modify((task) => {
      task.type ??= 'task'
      task.createdAt ??= task.updatedAt
    })
}

async function addTrash(tx: Transaction): Promise<void> {
  await tx
    .table<Task>('tasks')
    .toCollection()
    .modify((task) => {
      task.trashedAt ??= null
    })
}

export class VaultDB extends Dexie {
  tasks!: EntityTable<Task, 'id'>
  projects!: EntityTable<Project, 'id'>
  meta!: EntityTable<MetaEntry, 'key'>
  attachments!: EntityTable<Attachment, 'id'>
  attachmentData!: EntityTable<AttachmentData, 'id'>

  constructor(name = 'vault-tasks') {
    super(name)
    this.version(1).stores({
      tasks: 'id, projectId, status, dueDate, order, updatedAt, *tags',
      projects: 'id, order, updatedAt',
      meta: 'key',
    })
    this.version(2)
      .stores({ tasks: 'id, projectId, type, status, dueDate, order, updatedAt, *tags' })
      .upgrade(addTypeAndCreation)
    this.version(3).stores({ attachments: 'id, taskId', attachmentData: 'id' })
    this.version(4)
      .stores({ tasks: 'id, projectId, type, status, dueDate, order, updatedAt, *tags, parentId' })
      .upgrade(convertChecklists)
    this.version(5)
      .stores({ tasks: 'id, projectId, type, status, dueDate, order, updatedAt, *tags, parentId, trashedAt' })
      .upgrade(addTrash)
  }
}

export const db = new VaultDB()
