import '@/lib/zod-setup'
import { z } from 'zod'
import { MAX_ROWS } from './activity'

export const ACTIVITY_PERIODS = [7, 14, 30] as const
export const SECTION_KEYS = ['overdue', 'today', 'undated', 'upcoming'] as const
export const COLUMN_KEYS = ['key', 'status', 'priority', 'project', 'due'] as const
export const FILTER_KEYS = ['status', 'priority', 'type', 'project'] as const

export type SectionKey = (typeof SECTION_KEYS)[number]
export type ColumnKey = (typeof COLUMN_KEYS)[number]
export type FilterKey = (typeof FILTER_KEYS)[number]
export type ActivityPeriod = (typeof ACTIVITY_PERIODS)[number]

function flags<S extends z.ZodRawShape>(shape: S) {
  const schema = z.object(shape)
  return schema.catch(schema.parse({}))
}

function buildSchema() {
  const on = z.boolean().catch(true)
  const off = z.boolean().catch(false)
  return z.object({
    version: z.literal(1).catch(1),
    charts: flags({ completed: on, projects: on }),
    completedDays: z.union(ACTIVITY_PERIODS.map((days) => z.literal(days))).catch(14),
    projectIds: z.array(z.string()).max(MAX_ROWS).catch([]),
    projectLimit: z.number().int().min(1).max(MAX_ROWS).catch(MAX_ROWS),
    sections: flags({ overdue: off, today: on, undated: on, upcoming: off }),
    columns: flags({ key: on, status: on, priority: on, project: on, due: on }),
    filters: flags({ status: on, priority: on, type: on, project: on }),
  })
}

const homeSettingsSchema = buildSchema()

export type HomeSettings = z.infer<typeof homeSettingsSchema>
export type ChartKey = keyof HomeSettings['charts']

export const DEFAULT_HOME_SETTINGS: HomeSettings = homeSettingsSchema.parse({})

export function parseHomeSettings(value: unknown): HomeSettings {
  const result = homeSettingsSchema.safeParse(typeof value === 'object' && value !== null ? value : {})
  return result.success ? result.data : DEFAULT_HOME_SETTINGS
}
