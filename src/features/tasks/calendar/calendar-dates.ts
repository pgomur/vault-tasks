import { addDays, parseISODate, toISODate } from '@/lib/dates'

export const DAYS_PER_WEEK = 7

export function startOfWeek(iso: string): string {
  const offset = (parseISODate(iso).getDay() + DAYS_PER_WEEK - 1) % DAYS_PER_WEEK
  return addDays(iso, -offset)
}

export function startOfMonth(iso: string): string {
  return `${iso.slice(0, 7)}-01`
}

export function addMonths(iso: string, months: number): string {
  const date = parseISODate(startOfMonth(iso))
  date.setMonth(date.getMonth() + months)
  return toISODate(date)
}

export function weekDays(anchor: string): string[] {
  const first = startOfWeek(anchor)
  return Array.from({ length: DAYS_PER_WEEK }, (_, index) => addDays(first, index))
}

export function monthGrid(anchor: string): string[] {
  const first = startOfWeek(startOfMonth(anchor))
  const nextMonth = addMonths(anchor, 1)
  const days: string[] = []
  for (let day = first; day < nextMonth || days.length % DAYS_PER_WEEK !== 0; day = addDays(day, 1)) {
    days.push(day)
  }
  return days
}

export function sameMonth(a: string, b: string): boolean {
  return a.slice(0, 7) === b.slice(0, 7)
}

function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function monthTitle(anchor: string, locale: string): string {
  return capitalize(new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(parseISODate(anchor)))
}

export function weekTitle(anchor: string, locale: string): string {
  const days = weekDays(anchor)
  const first = parseISODate(days[0] ?? anchor)
  const last = parseISODate(days.at(-1) ?? anchor)
  return new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short', year: 'numeric' }).formatRange(first, last)
}

export function weekdayNames(locale: string, style: 'short' | 'narrow'): string[] {
  const format = new Intl.DateTimeFormat(locale, { weekday: style })
  return weekDays('2024-01-01').map((day) => format.format(parseISODate(day)))
}

export function dayLabel(iso: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long', day: 'numeric', month: 'long' }).format(parseISODate(iso))
}

export const MONTHS_PER_YEAR = 12

export function monthNames(locale: string, style: 'short' | 'long'): string[] {
  const format = new Intl.DateTimeFormat(locale, { month: style })
  return Array.from({ length: MONTHS_PER_YEAR }, (_, index) =>
    capitalize(format.format(new Date(2024, index, 1)).replace(/\.$/u, '')),
  )
}

export function monthStart(year: number, month: number): string {
  return `${String(year).padStart(4, '0')}-${String(month + 1).padStart(2, '0')}-01`
}
