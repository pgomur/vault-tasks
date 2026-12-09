import { type ComponentProps, lazy, type ReactElement, Suspense } from 'react'

const CalendarView = lazy(async () => ({ default: (await import('./calendar-view')).CalendarView }))

export function LazyCalendarView(props: ComponentProps<typeof CalendarView>): ReactElement {
  return (
    <Suspense fallback={null}>
      <CalendarView {...props} />
    </Suspense>
  )
}
