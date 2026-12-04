import { type ReactElement, useCallback, useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { useMessages } from '@/i18n/locale'
import { formatLongDay } from '@/lib/dates'
import type { DayActivity } from './activity'

const MARGIN = { top: 4, right: 4, bottom: 0, left: 4 }

function dayOfMonth(value: unknown): string {
  return String(value).slice(8, 10).replace(/^0/u, '')
}

export function CompletedChart({ days }: { days: readonly DayActivity[] }): ReactElement {
  const m = useMessages()
  const locale = m.dates.locale
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const config = useMemo<ChartConfig>(() => ({ count: { label: m.home.completed } }), [m])
  const formatLabel = useCallback((label: unknown) => formatLongDay(String(label), locale), [locale])
  const tooltip = useMemo(() => <ChartTooltipContent indicator="line" labelFormatter={formatLabel} />, [formatLabel])
  return (
    <Card className="gap-4 py-5 shadow-none">
      <CardHeader className="px-5">
        <CardTitle>{m.home.completedByDay}</CardTitle>
        <CardDescription>{m.home.lastDays(days.length)}</CardDescription>
        <CardAction className="text-2xl font-semibold tabular-nums">{total}</CardAction>
      </CardHeader>
      <CardContent className="px-3">
        <ChartContainer config={config} className="aspect-auto h-44 w-full">
          <BarChart accessibilityLayer data={days} margin={MARGIN}>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={Math.ceil(days.length / 15) - 1}
              tickFormatter={dayOfMonth}
            />
            <ChartTooltip cursor={false} content={tooltip} />
            <Bar dataKey="count" fill="var(--color-brand)" radius={4} />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}
