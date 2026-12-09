const REVOKE_AFTER_MS = 60_000
const opened = new Map<string, string>()

export function downloadBlob(blob: Blob, name: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, REVOKE_AFTER_MS)
}

export function releaseBlob(key: string): void {
  const url = opened.get(key)
  if (url !== undefined) {
    URL.revokeObjectURL(url)
    opened.delete(key)
  }
}

export function releaseAllBlobs(): void {
  for (const url of opened.values()) {
    URL.revokeObjectURL(url)
  }
  opened.clear()
}

export function openBlob(key: string, blob: Blob): void {
  let url = opened.get(key)
  if (url === undefined) {
    url = URL.createObjectURL(blob)
    opened.set(key, url)
  }
  window.open(url, '_blank', 'noopener')
}
