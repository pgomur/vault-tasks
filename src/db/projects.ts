import { generateKeyBetween } from 'fractional-indexing'
import { db, type VaultDB } from './db'
import { newStamp, stampAll } from './stamps'
import { PROJECT_FIELDS, type Project } from './types'

export const PROJECT_COLORS = [
  '#3B82F6',
  '#6366F1',
  '#A855F7',
  '#EC4899',
  '#F43F5E',
  '#EF4444',
  '#F97316',
  '#F59E0B',
  '#EAB308',
  '#84CC16',
  '#22C55E',
  '#10B981',
  '#14B8A6',
  '#06B6D4',
  '#92400E',
  '#737373',
] as const

export type ProjectColor = (typeof PROJECT_COLORS)[number]

export type ColorName =
  | 'blue'
  | 'indigo'
  | 'purple'
  | 'pink'
  | 'rose'
  | 'red'
  | 'orange'
  | 'amber'
  | 'yellow'
  | 'lime'
  | 'green'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'brown'
  | 'gray'

export const COLOR_NAMES: Record<ProjectColor, ColorName> = {
  '#3B82F6': 'blue',
  '#6366F1': 'indigo',
  '#A855F7': 'purple',
  '#EC4899': 'pink',
  '#F43F5E': 'rose',
  '#EF4444': 'red',
  '#F97316': 'orange',
  '#F59E0B': 'amber',
  '#EAB308': 'yellow',
  '#84CC16': 'lime',
  '#22C55E': 'green',
  '#10B981': 'emerald',
  '#14B8A6': 'teal',
  '#06B6D4': 'cyan',
  '#92400E': 'brown',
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

export type ProjectPatch = Partial<Pick<Project, 'name' | 'color' | 'archivedAt'>>

export async function updateProject(id: string, patch: ProjectPatch, database: VaultDB = db): Promise<void> {
  const fields = PROJECT_FIELDS.filter((field) => field in patch)
  if (fields.length === 0) {
    return
  }
  const stamp = await newStamp(database)
  await database.transaction('rw', database.projects, async () => {
    const current = await database.projects.get(id)
    if (current === undefined || current.deleted !== undefined) {
      return
    }
    const next: Project = {
      ...current,
      ...patch,
      ts: { ...current.ts, ...stampAll(fields, stamp) },
      updatedAt: stamp.t,
    }
    await database.projects.put(next)
  })
}

export function setProjectArchived(id: string, archived: boolean, database: VaultDB = db): Promise<void> {
  return updateProject(id, { archivedAt: archived ? Date.now() : null }, database)
}

export async function moveProject(id: string, beforeId: string | null, database: VaultDB = db): Promise<void> {
  const stamp = await newStamp(database)
  await database.transaction('rw', database.projects, async () => {
    const ordered = (await database.projects.orderBy('order').toArray()).filter(
      (project) => project.deleted === undefined && project.id !== id,
    )
    const current = await database.projects.get(id)
    if (current === undefined || current.deleted !== undefined || beforeId === id) {
      return
    }
    const index = beforeId === null ? ordered.length : ordered.findIndex((project) => project.id === beforeId)
    if (index === -1) {
      return
    }
    const order = generateKeyBetween(ordered[index - 1]?.order ?? null, ordered[index]?.order ?? null)
    await database.projects.put({ ...current, order, ts: { ...current.ts, order: stamp }, updatedAt: stamp.t })
  })
}
