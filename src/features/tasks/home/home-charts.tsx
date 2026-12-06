import { type ReactElement, useMemo } from 'react'
import { useTaskSnapshot } from '@/features/tasks/store/task-store'
import { useMessages } from '@/i18n/locale'
import { todayISO } from '@/lib/dates'
import { cn } from '@/lib/utils'
import { flowByDay, statusRows } from './activity'
import { FlowChart } from './flow-chart'
import { useHomeSettings } from './home-settings-store'
import { StatusChart } from './status-chart'

export function HomeCharts(): ReactElement {
  const m = useMessages()
  const snapshot = useTaskSnapshot()
  const { charts, completedDays } = useHomeSettings()
  const today = todayISO()
  const days = useMemo(
    () =>
      snapshot === undefined
        ? []
        : flowByDay([...snapshot.index.pending, ...snapshot.index.done], today, completedDays),
    [snapshot, today, completedDays],
  )
  const rows = useMemo(() => (snapshot === undefined ? [] : statusRows(snapshot.index.pending)), [snapshot])
  return (
    <section
      aria-label={m.home.activity}
      className={cn('order-last grid gap-4 lg:order-none', charts.flow && charts.status && 'lg:grid-cols-2')}
    >
      {charts.flow ? <FlowChart days={days} /> : null}
      {charts.status ? <StatusChart rows={rows} /> : null}
    </section>
  )
}
