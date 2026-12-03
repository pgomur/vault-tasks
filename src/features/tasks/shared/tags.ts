export function normalizeTag(raw: string): string {
  return raw.trim().replace(/^#+/u, '').toLowerCase().replaceAll(/\s+/gu, '-').slice(0, 30)
}
