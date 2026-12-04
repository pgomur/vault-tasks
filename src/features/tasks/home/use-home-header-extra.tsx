import { type ReactNode, useMemo } from 'react'
import type { Project } from '@/db/types'
import { HomeCustomizeButton } from './home-customize-button'

export function useHomeHeaderExtra(isHome: boolean, projects: readonly Project[] | undefined): ReactNode {
  return useMemo(
    () => (isHome && projects !== undefined ? <HomeCustomizeButton projects={projects} /> : null),
    [isHome, projects],
  )
}
