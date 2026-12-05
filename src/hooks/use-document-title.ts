import { useEffect } from 'react'

export const APP_NAME = 'Vault Task'

export function documentTitle(page: string): string {
  const trimmed = page.trim()
  return trimmed === '' ? APP_NAME : `${trimmed} - ${APP_NAME}`
}

export function useDocumentTitle(page: string): void {
  useEffect(() => {
    document.title = documentTitle(page)
  }, [page])
}
