import { type ReactElement, Suspense } from 'react'
import type { Project } from '@/db/types'
import { LazyProjectDialog } from '@/features/projects/lazy-project-dialog'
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
      {dialogs.editing ? (
        <Suspense fallback={null}>
          <LazyProjectDialog open onOpenChange={dialogs.setEditing} project={project} />
        </Suspense>
      ) : null}
      {dialogs.removing ? (
        <DeleteProjectDialog project={project} total={total} open onOpenChange={dialogs.setRemoving} />
      ) : null}
    </>
  )
}
