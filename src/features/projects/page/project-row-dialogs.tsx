import type { ReactElement } from 'react'
import type { Project } from '@/db/types'
import { ProjectDialog } from '@/features/projects/project-dialog'
import { DeleteProjectDialog } from './delete-project-dialog'
import type { ProjectDialogs } from './use-project-actions'

interface ProjectRowDialogsProps {
  project: Project
  total: number
  dialogs: ProjectDialogs
}

export function ProjectRowDialogs({ project, total, dialogs }: ProjectRowDialogsProps): ReactElement {
  return (
    <>
      {dialogs.editing ? <ProjectDialog open onOpenChange={dialogs.setEditing} project={project} /> : null}
      {dialogs.removing ? (
        <DeleteProjectDialog project={project} total={total} open onOpenChange={dialogs.setRemoving} />
      ) : null}
    </>
  )
}
