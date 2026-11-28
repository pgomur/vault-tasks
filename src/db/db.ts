import { Dexie, type EntityTable, type Transaction } from 'dexie'
import type { MetaEntry, Project, Task } from './types'

async function addTypeAndCreation(tx: Transaction): Promise<void> {
  await tx
    .table<Task>('tasks')
    .toCollection()
    .modify((task) => {
      task.type ??= 'task'
      task.createdAt ??= task.updatedAt
    })
}

export class VaultDB extends Dexie {
  tasks!: EntityTable<Task, 'id'>
  projects!: EntityTable<Project, 'id'>
  meta!: EntityTable<MetaEntry, 'key'>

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
  }
}

export const db = new VaultDB()
