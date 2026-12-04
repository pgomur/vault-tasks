import { ChartBar, ChartColumn } from 'lucide-react'
import { type ReactElement, type ReactNode, useCallback } from 'react'
import type { Project } from '@/db/types'
import { useHomeSettings } from '@/features/tasks/home/home-settings-store'
import { useMessages } from '@/i18n/locale'
import { LimitOption, PeriodOption } from './chart-options'
import { ChartToggle } from './chart-toggle'
import { ProjectPicker } from './project-picker'
import { SettingsBlock } from './settings-block'

const COMPLETED_ICON = <ChartColumn aria-hidden="true" />
const PROJECT_ICON = <ChartBar aria-hidden="true" />

export function CompletedChartBlock(): ReactElement {
  const m = useMessages()
  const { charts, completedDays } = useHomeSettings()
  const action = useCallback(
    (labelId: string): ReactNode => <ChartToggle chart="completed" checked={charts.completed} labelId={labelId} />,
    [charts.completed],
  )
  return (
    <SettingsBlock
      icon={COMPLETED_ICON}
      title={m.home.completedByDay}
      description={m.customize.completedHint}
      action={action}
    >
      {charts.completed ? <PeriodOption value={completedDays} /> : null}
    </SettingsBlock>
  )
}

export function ProjectChartBlock({ projects }: { projects: readonly Project[] }): ReactElement {
  const m = useMessages()
  const { charts, projectLimit, projectIds } = useHomeSettings()
  const action = useCallback(
    (labelId: string): ReactNode => <ChartToggle chart="projects" checked={charts.projects} labelId={labelId} />,
    [charts.projects],
  )
  return (
    <SettingsBlock icon={PROJECT_ICON} title={m.home.byProject} description={m.customize.projectHint} action={action}>
      {charts.projects ? (
        <>
          <LimitOption value={projectLimit} />
          <ProjectPicker projects={projects} selected={projectIds} />
        </>
      ) : null}
    </SettingsBlock>
  )
}
