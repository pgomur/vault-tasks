import type { ReactElement } from 'react'
import { ProjectDialog } from './project-dialog'

export function NewProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}): ReactElement {
  return <ProjectDialog open={open} onOpenChange={onOpenChange} />
}
