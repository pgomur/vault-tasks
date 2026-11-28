import { Dexie, type EntityTable } from 'dexie'
import type { MetaEntry, Project, Task } from './types'

export class VaultDB extends Dexie {
  tasks!: EntityTable<Task, 'id'>
  projects!: EntityTable<Project, 'id'>
  meta!: EntityTable<MetaEntry, 'key'>

  constructor(name = 'vault-tasks') {
    super(name)
    this.version(1).stores({
      tasks: 'id, projectId, status, dueDate, updatedAt, *tags',
      projects: 'id, updatedAt',
      meta: 'key',
    })
  }
}

export const db = new VaultDB()
