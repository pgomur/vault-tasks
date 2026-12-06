import { type ReactElement, useCallback, useMemo } from 'react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart'
import { useMessages } from '@/i18n/locale'
import { formatLongDay } from '@/lib/dates'
import type { DayFlow } from './activity'

const MARGIN = { top: 8, right: 12, bottom: 0, left: 0 }
const LEGEND = <ChartLegendContent />
const Y_AXIS = <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={28} tickMargin={4} />
const CREATED = <Line dataKey="created" type="linear" stroke="var(--brand)" strokeWidth={2} dot={false} />
const COMPLETED = <Line dataKey="completed" type="linear" stroke="var(--status-done-dot)" strokeWidth={2} dot={false} />

function dayOfMonth(value: unknown): string {
  return String(value).slice(8, 10).replace(/^0/u, '')
}

export function FlowChart({ days }: { days: readonly DayFlow[] }): ReactElement {
  const m = useMessages()
  const locale = m.dates.locale
  const config = useMemo<ChartConfig>(
    () => ({ created: { label: m.home.created }, completed: { label: m.home.completed } }),
    [m],
  )
  const formatLabel = useCallback((label: unknown) => formatLongDay(String(label), locale), [locale])
  const tooltip = useMemo(() => <ChartTooltipContent indicator="line" labelFormatter={formatLabel} />, [formatLabel])
  return (
    <Card className="gap-4 py-5 shadow-none">
      <CardHeader className="px-5">
        <CardTitle>{m.home.flow}</CardTitle>
        <CardDescription>{m.home.flowDescription(days.length)}</CardDescription>
      </CardHeader>
      <CardContent className="px-3">
        <ChartContainer config={config} className="aspect-auto h-44 w-full">
          <LineChart accessibilityLayer data={days} margin={MARGIN}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={Math.ceil(days.length / 15) - 1}
              tickFormatter={dayOfMonth}
            />
            {Y_AXIS}
            <ChartTooltip cursor={false} content={tooltip} />
            {CREATED}
            {COMPLETED}
            <ChartLegend content={LEGEND} itemSorter={null} />
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
