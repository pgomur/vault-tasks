const DAY_MS = 86_400_000

export interface DateLabels {
  locale: string
  today: string
  yesterday: string
  tomorrow: string
  overdue: (date: string) => string
  justNow: string
}

const formatters = new Map<string, Intl.DateTimeFormat>()
const relativeFormatters = new Map<string, Intl.RelativeTimeFormat>()

function dateFormat(locale: string, name: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const cacheKey = `${locale}|${name}`
  let format = formatters.get(cacheKey)
  if (format === undefined) {
    format = new Intl.DateTimeFormat(locale, options)
    formatters.set(cacheKey, format)
  }
  return format
}

function relativeFormat(locale: string): Intl.RelativeTimeFormat {
  let format = relativeFormatters.get(locale)
  if (format === undefined) {
    format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
    relativeFormatters.set(locale, format)
  }
  return format
}

function toUTC(iso: string): number {
  const [year, month, day] = iso.split('-').map(Number)
  return Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1)
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}

export function formatShortDate(iso: string, locale: string): string {
  return dateFormat(locale, 'short', { day: 'numeric', month: 'short', timeZone: 'UTC' })
    .format(toUTC(iso))
    .replace('.', '')
}

export function toISODate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export function parseISODate(value: string): Date {
  return new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10)))
}

export function addDays(iso: string, days: number): string {
  const date = parseISODate(iso)
  date.setDate(date.getDate() + days)
  return toISODate(date)
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUTC(to) - toUTC(from)) / DAY_MS)
}

export function formatDue(due: string, today: string, labels: DateLabels): string {
  const diff = daysBetween(today, due)
  if (diff === 0) {
    return labels.today
  }
  if (diff === -1) {
    return labels.yesterday
  }
  if (diff === 1) {
    return labels.tomorrow
  }
  if (diff > 1 && diff < 7) {
    return capitalize(dateFormat(labels.locale, 'weekday', { weekday: 'long', timeZone: 'UTC' }).format(toUTC(due)))
  }
  return formatShortDate(due, labels.locale)
}

export function formatDueLong(due: string, today: string, labels: DateLabels): string {
  const label = formatDue(due, today, labels)
  const date = formatShortDate(due, labels.locale)
  const base = label === date ? date : `${label}, ${date}`
  return daysBetween(today, due) < 0 ? labels.overdue(base) : base
}

export function formatLongDay(iso: string, locale: string): string {
  const format = dateFormat(locale, 'longDay', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })
  return capitalize(format.format(toUTC(iso)))
}

export function formatFullDate(timestamp: number, locale: string): string {
  return dateFormat(locale, 'full', { day: 'numeric', month: 'short', year: 'numeric' })
    .format(timestamp)
    .replaceAll('.', '')
}

export function formatRelative(timestamp: number, now: number, labels: DateLabels): string {
  const seconds = Math.round((timestamp - now) / 1000)
  if (Math.abs(seconds) < 60) {
    return labels.justNow
  }
  const format = relativeFormat(labels.locale)
  const minutes = Math.round(seconds / 60)
  if (Math.abs(minutes) < 60) {
    return format.format(minutes, 'minute')
  }
  const hours = Math.round(minutes / 60)
  if (Math.abs(hours) < 24) {
    return format.format(hours, 'hour')
  }
  return format.format(Math.round(hours / 24), 'day')
}

export function localDayRange(iso: string): [number, number] {
  const [year, month, day] = iso.split('-').map(Number)
  const start = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1).getTime()
  const end = new Date(year ?? 1970, (month ?? 1) - 1, (day ?? 1) + 1).getTime()
  return [start, end]
}
