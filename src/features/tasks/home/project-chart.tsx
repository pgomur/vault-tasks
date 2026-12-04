import { type ReactElement, useMemo } from 'react'
import { Bar, BarChart, XAxis, YAxis } from 'recharts'
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart'
import { Empty, EmptyDescription, EmptyHeader } from '@/components/ui/empty'
import { useMessages } from '@/i18n/locale'
import { ProjectTick } from './project-tick'
import { MAX_ROWS, type ProjectLoad } from './activity'

const CHART_HEIGHT = 176
const MAX_BAR = Math.floor(CHART_HEIGHT / MAX_ROWS) - 8
const TICK = <ProjectTick />
const MARGIN = { top: 0, right: 8, bottom: 0, left: 0 }
const NO_PROJECT_COLOR = 'var(--muted-foreground)'
const DOMAIN: [number, string] = [0, 'dataMax']
const TOOLTIP = <ChartTooltipContent hideLabel indicator="line" nameKey="name" />

function barColor(load: ProjectLoad): string {
  return load.color ?? NO_PROJECT_COLOR
}

export function ProjectChart({ loads }: { loads: readonly ProjectLoad[] }): ReactElement {
  const m = useMessages()
  const config = useMemo<ChartConfig>(() => ({ count: { label: m.home.pendingTasks } }), [m])
  const total = loads.reduce((sum, load) => sum + load.count, 0)
  const data = useMemo(() => loads.map((load) => ({ ...load, fill: barColor(load) })), [loads])
  return (
    <Card className="gap-4 py-5 shadow-none">
      <CardHeader className="px-5">
        <CardTitle>{m.home.byProject}</CardTitle>
        <CardDescription>{m.home.pendingTasks}</CardDescription>
        <CardAction className="text-2xl font-semibold tabular-nums">{total}</CardAction>
      </CardHeader>
      <CardContent className="px-3">
        {loads.length === 0 ? (
          <Empty className="h-44 p-6 md:p-6">
            <EmptyHeader>
              <EmptyDescription>{m.home.noPending}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ChartContainer config={config} className="aspect-auto h-44 w-full">
            <BarChart accessibilityLayer data={data} layout="vertical" margin={MARGIN}>
              <YAxis dataKey="name" type="category" tickLine={false} axisLine={false} width={120} tick={TICK} />
              <XAxis dataKey="count" type="number" hide allowDecimals={false} domain={DOMAIN} />
              <ChartTooltip cursor={false} content={TOOLTIP} />
              <Bar dataKey="count" radius={4} maxBarSize={MAX_BAR} />
            </BarChart>
          </ChartContainer>
        )}
      </CardContent>
    </Card>
  )
}
