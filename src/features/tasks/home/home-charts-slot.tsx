import { type ReactElement, Suspense, lazy, useMemo } from 'react'
import { HomeChartsSkeleton } from './home-charts-skeleton'
import { useHomeSettings } from './home-settings-store'

const LazyHomeCharts = lazy(async () => ({ default: (await import('./home-charts')).HomeCharts }))

export function HomeChartsSlot(): ReactElement | null {
  const { charts } = useHomeSettings()
  const count = Number(charts.completed) + Number(charts.projects)
  const fallback = useMemo(() => <HomeChartsSkeleton count={count} />, [count])
  if (count === 0) {
    return null
  }
  return (
    <Suspense fallback={fallback}>
      <LazyHomeCharts />
    </Suspense>
  )
}
