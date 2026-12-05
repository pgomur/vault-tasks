import { type ReactElement, useCallback, useMemo } from 'react'
import { FormDialogFooter } from '@/components/form-dialog-footer'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { createProject, updateProject } from '@/db/projects'
import type { Project } from '@/db/types'
import { useFormSubmit } from '@/hooks/use-form-submit'
import { useMessages } from '@/i18n/locale'
import { ProjectFields } from './project-fields'
import { type ProjectValues, toProjectValues, useProjectForm } from './project-form'

interface ProjectDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  project?: Project
}

export function ProjectDialog({ open, onOpenChange, project }: ProjectDialogProps): ReactElement {
  const m = useMessages()
  const initial = useMemo(
    () => (project === undefined ? undefined : toProjectValues(project.name, project.color)),
    [project],
  )
  const form = useProjectForm(open, initial)
  const onValid = useCallback(
    async (values: ProjectValues) => {
      await (project === undefined ? createProject(values) : updateProject(project.id, values))
      onOpenChange(false)
    },
    [onOpenChange, project],
  )
  const submit = useFormSubmit(form, onValid)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} showCloseButton={false}>
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <DialogHeader>
            <DialogTitle>{project === undefined ? m.newProject.title : m.projects.editTitle}</DialogTitle>
          </DialogHeader>
          <ProjectFields form={form} />
          <FormDialogFooter submitLabel={project === undefined ? m.newProject.submit : m.projects.save} />
        </form>
      </DialogContent>
    </Dialog>
  )
}
