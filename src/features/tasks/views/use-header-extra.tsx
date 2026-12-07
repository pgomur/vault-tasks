import { type ReactNode, useMemo } from 'react'
import { CalendarModeToggle } from '@/features/tasks/calendar/toolbar/calendar-mode-toggle'
import { HomeCustomizeButton } from '@/features/tasks/home/home-customize-button'
import type { View } from './views'

export function useHeaderExtra(kind: View['kind']): ReactNode {
  return useMemo(() => {
    if (kind === 'upcoming') {
      return <CalendarModeToggle />
    }
    return kind === 'home' ? <HomeCustomizeButton /> : null
  }, [kind])
}
