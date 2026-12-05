export function taskPath(key: string): string {
  return `/tasks/${key}`
}

export function taskUrl(key: string): string {
  return `${window.location.origin}${window.location.pathname}#${taskPath(key)}`
}

export function openTaskInNewTab(key: string): void {
  window.open(taskUrl(key), '_blank', 'noopener')
}
