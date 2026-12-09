const REVOKE_AFTER_MS = 60_000

export function withObjectUrl(blob: Blob, apply: (url: string) => void): void {
  const url = URL.createObjectURL(blob)
  apply(url)
  window.setTimeout(() => {
    URL.revokeObjectURL(url)
  }, REVOKE_AFTER_MS)
}

export function downloadBlob(blob: Blob, name: string): void {
  withObjectUrl(blob, (url) => {
    const link = document.createElement('a')
    link.href = url
    link.download = name
    link.click()
  })
}
