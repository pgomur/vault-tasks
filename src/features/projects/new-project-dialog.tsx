import { type ReactElement, useCallback } from 'react'
import { FormDialogFooter } from '@/components/form-dialog-footer'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { createProject } from '@/db/projects'
import { useFormSubmit } from '@/hooks/use-form-submit'
import { useMessages } from '@/i18n/locale'
import { ProjectFields } from './project-fields'
import { type ProjectValues, useProjectForm } from './project-form'

export function NewProjectDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}): ReactElement {
  const m = useMessages()
  const form = useProjectForm(open)
  const onValid = useCallback(
    async (values: ProjectValues) => {
      await createProject(values)
      onOpenChange(false)
    },
    [onOpenChange],
  )
  const submit = useFormSubmit(form, onValid)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} closeLabel={m.common.close}>
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <DialogHeader>
            <DialogTitle>{m.newProject.title}</DialogTitle>
          </DialogHeader>
          <ProjectFields form={form} />
          <FormDialogFooter submitLabel={m.newProject.submit} />
        </form>
      </DialogContent>
    </Dialog>
  )
}
