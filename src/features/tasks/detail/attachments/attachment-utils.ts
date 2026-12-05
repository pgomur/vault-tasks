const UNITS = ['B', 'KB', 'MB', 'GB'] as const

export function formatBytes(bytes: number, locale: string): string {
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  const digits = unit === 0 || value >= 10 ? 0 : 1
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(value)
  return `${number} ${UNITS[unit] ?? 'B'}`
}

export function isImage(type: string): boolean {
  return /^image\/(png|jpe?g|gif|webp|avif|bmp)$/u.test(type)
}

export function canOpen(type: string): boolean {
  return isImage(type) || /^(application\/pdf|text\/plain|audio\/[\w.+-]+|video\/[\w.+-]+)$/u.test(type)
}
