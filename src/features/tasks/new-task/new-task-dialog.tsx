import { type ReactElement, useCallback } from 'react'
import { FormDialogFooter } from '@/components/form-dialog-footer'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { type NewTask, createTask } from '@/db/tasks'
import type { Project } from '@/db/types'
import { useFormSubmit } from '@/hooks/use-form-submit'
import { useMessages } from '@/i18n/locale'
import { NewTaskFields } from './new-task-fields'
import { useNewTaskForm } from './new-task-form'
import { type NewTaskValues, toNewTask } from './new-task-schema'

interface NewTaskDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  projects: Project[]
  defaults: Omit<NewTask, 'title'> | undefined
}

export function NewTaskDialog({ open, onOpenChange, projects, defaults }: NewTaskDialogProps): ReactElement {
  const m = useMessages()
  const form = useNewTaskForm(open, defaults)
  const onValid = useCallback(
    async (values: NewTaskValues) => {
      await createTask({ ...toNewTask(values), tags: defaults?.tags })
      onOpenChange(false)
    },
    [onOpenChange, defaults],
  )
  const submit = useFormSubmit(form, onValid)
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined} showCloseButton={false}>
        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <DialogHeader>
            <DialogTitle>{m.newTask.title}</DialogTitle>
          </DialogHeader>
          <NewTaskFields form={form} projects={projects} />
          <FormDialogFooter submitLabel={m.newTask.submit} />
        </form>
      </DialogContent>
    </Dialog>
  )
}
