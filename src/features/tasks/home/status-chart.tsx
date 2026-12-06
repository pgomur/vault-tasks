import { type ReactElement, useCallback, useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { useMessages } from '@/i18n/locale'
import { OPEN_STATUSES, type OpenStatus, type StatusRow } from './activity'

const MARGIN = { top: 8, right: 4, bottom: 0, left: 0 }
const Y_AXIS = <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} tickMargin={4} />
const COLORS: Record<OpenStatus, string> = {
  todo: 'var(--status-todo-dot)',
  doing: 'var(--status-doing-dot)',
  review: 'var(--status-review-dot)',
}

export function StatusChart({ rows }: { rows: readonly StatusRow[] }): ReactElement {
  const m = useMessages()
  const total = rows.reduce((sum, row) => sum + row.count, 0)
  const data = useMemo(() => rows.map((row) => ({ ...row, fill: COLORS[row.status] })), [rows])
  const config = useMemo<ChartConfig>(() => ({ count: { label: m.home.tasks } }), [m])
  const statusLabel = useCallback(
    (value: unknown) => {
      const status = OPEN_STATUSES.find((candidate) => candidate === value)
      return status === undefined ? '' : m.status[status]
    },
    [m],
  )
  const tooltip = useMemo(() => <ChartTooltipContent indicator="line" labelFormatter={statusLabel} />, [statusLabel])
  return (
    <Card className="gap-4 py-5 shadow-none">
      <CardHeader className="px-5">
        <CardTitle>{m.home.statusTitle}</CardTitle>
        <CardDescription>{m.home.totalDescription(total)}</CardDescription>
      </CardHeader>
      <CardContent className="px-3">
        <ChartContainer config={config} className="aspect-auto h-44 w-full">
          <BarChart accessibilityLayer data={data} margin={MARGIN}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="status" tickLine={false} axisLine={false} tickMargin={8} tickFormatter={statusLabel} />
            {Y_AXIS}
            <ChartTooltip cursor={false} content={tooltip} />
            <Bar dataKey="count" radius={4} maxBarSize={56} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
