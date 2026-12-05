import { type ReactNode, useMemo } from 'react'
import type { Project } from '@/db/types'
import { CalendarModeToggle } from '@/features/tasks/calendar/calendar-mode-toggle'
import { HomeCustomizeButton } from '@/features/tasks/home/home-customize-button'
import type { View } from './views'

export function useHeaderExtra(kind: View['kind'], projects: readonly Project[] | undefined): ReactNode {
  return useMemo(() => {
    if (kind === 'upcoming') {
      return <CalendarModeToggle />
    }
    return kind === 'home' && projects !== undefined ? <HomeCustomizeButton projects={projects} /> : null
  }, [kind, projects])
}
