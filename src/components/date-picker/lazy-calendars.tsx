import { type ComponentProps, type ReactElement, Suspense, lazy } from 'react'

const DatePickerCalendar = lazy(async () => {
  const module = await import('./date-picker-calendar')
  return { default: module.DatePickerCalendar }
})

const DateRangeCalendar = lazy(async () => {
  const module = await import('./date-range-calendar')
  return { default: module.DateRangeCalendar }
})

const FALLBACK = <div className="size-[280px]" />

export function LazyDatePickerCalendar(props: ComponentProps<typeof DatePickerCalendar>): ReactElement {
  return (
    <Suspense fallback={FALLBACK}>
      <DatePickerCalendar {...props} />
    </Suspense>
  )
}

export function LazyDateRangeCalendar(props: ComponentProps<typeof DateRangeCalendar>): ReactElement {
  return (
    <Suspense fallback={FALLBACK}>
      <DateRangeCalendar {...props} />
    </Suspense>
  )
}
