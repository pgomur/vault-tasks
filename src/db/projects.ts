import { generateKeyBetween } from 'fractional-indexing'
import { db, type VaultDB } from './db'
import { newStamp, stampAll } from './stamps'
import { PROJECT_FIELDS, type Project } from './types'

export const PROJECT_COLORS = [
  '#3B82F6',
  '#F59E0B',
  '#A855F7',
  '#22C55E',
  '#EC4899',
  '#14B8A6',
  '#EF4444',
  '#737373',
] as const

export type ProjectColor = (typeof PROJECT_COLORS)[number]

export type ColorName = 'blue' | 'amber' | 'purple' | 'green' | 'pink' | 'teal' | 'red' | 'gray'

export const COLOR_NAMES: Record<ProjectColor, ColorName> = {
  '#3B82F6': 'blue',
  '#F59E0B': 'amber',
  '#A855F7': 'purple',
  '#22C55E': 'green',
  '#EC4899': 'pink',
  '#14B8A6': 'teal',
  '#EF4444': 'red',
  '#737373': 'gray',
}

export interface NewProject {
  name: string
  color: string
}

export async function createProject(input: NewProject, database: VaultDB = db): Promise<string> {
  const stamp = await newStamp(database)
  return database.transaction('rw', database.projects, async () => {
    const last = await database.projects.where('order').above('').last()
    const project: Project = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      color: input.color,
      order: generateKeyBetween(last?.order ?? null, null),
      archivedAt: null,
      ts: stampAll(PROJECT_FIELDS, stamp),
      updatedAt: stamp.t,
    }
    await database.projects.add(project)
    return project.id
  })
}
