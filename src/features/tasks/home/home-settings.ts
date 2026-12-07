import '@/lib/zod-setup'
import { catch as fallback, z } from 'zod/mini'

export const ACTIVITY_PERIODS = [7, 14, 30] as const
export const SECTION_KEYS = ['overdue', 'today', 'undated', 'upcoming'] as const
export const COLUMN_KEYS = ['key', 'status', 'priority', 'project', 'due'] as const
export const FILTER_KEYS = ['status', 'priority', 'type', 'project'] as const

export type SectionKey = (typeof SECTION_KEYS)[number]
export type ColumnKey = (typeof COLUMN_KEYS)[number]
export type FilterKey = (typeof FILTER_KEYS)[number]
export type ActivityPeriod = (typeof ACTIVITY_PERIODS)[number]

function flags<S extends Record<string, z.ZodMiniType>>(shape: S) {
  const schema = z.object(shape)
  return fallback(schema, schema.parse({}))
}

function buildSchema() {
  const on = fallback(z.boolean(), true)
  const off = fallback(z.boolean(), false)
  return z.object({
    version: fallback(z.literal(1), 1),
    charts: flags({ flow: on, status: on }),
    completedDays: fallback(z.union(ACTIVITY_PERIODS.map((days) => z.literal(days))), 14),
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
