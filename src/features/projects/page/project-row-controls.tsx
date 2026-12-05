import { type ReactElement, useMemo } from 'react'
import type { Project } from '@/db/types'
import { ProjectMenu } from './project-menu'
import { ProjectRowDialogs } from './project-row-dialogs'
import { useProjectActions } from './use-project-actions'

interface ProjectRowControlsProps {
  project: Project
  total: number
  previousId: string | null
  nextId: string | null
  afterNextId: string | null
}

export function ProjectRowControls({
  project,
  total,
  previousId,
  nextId,
  afterNextId,
}: ProjectRowControlsProps): ReactElement {
  const neighbors = useMemo(() => ({ previousId, nextId, afterNextId }), [previousId, nextId, afterNextId])
  const [actions, dialogs] = useProjectActions(project, neighbors)
  return (
    <>
      <ProjectMenu project={project} actions={actions} />
      <ProjectRowDialogs project={project} total={total} dialogs={dialogs} />
    </>
  )
}
