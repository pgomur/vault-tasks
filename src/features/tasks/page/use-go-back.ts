import { useCanGoBack, useNavigate, useRouter } from '@tanstack/react-router'
import { useCallback } from 'react'

export function useGoBack(): () => void {
  const router = useRouter()
  const navigate = useNavigate()
  const canGoBack = useCanGoBack()
  return useCallback(() => {
    if (canGoBack) {
      router.history.back()
      return
    }
    void navigate({ to: '/' })
  }, [canGoBack, router, navigate])
}
