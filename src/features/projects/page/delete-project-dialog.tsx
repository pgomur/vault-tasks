import { type ReactElement, useCallback, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { type ProjectTasksFate, deleteProject } from '@/db/project-delete'
import type { Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'

interface DeleteProjectDialogProps {
  project: Project
  total: number
  open: boolean
  onOpenChange: (open: boolean) => void
}

function isFate(value: string): value is ProjectTasksFate {
  return value === 'unassign' || value === 'trash'
}

interface TaskFateChoiceProps {
  total: number
  fate: ProjectTasksFate
  onChange: (value: string) => void
}

function TaskFateChoice({ total, fate, onChange }: TaskFateChoiceProps): ReactElement {
  const m = useMessages()
  return (
    <>
      <RadioGroup value={fate} onValueChange={onChange} className="gap-3">
        <Label className="flex items-center gap-2.5 font-normal">
          <RadioGroupItem value="unassign" />
          {m.projects.keepTasks(total)}
        </Label>
        <Label className="flex items-start gap-2.5 font-normal">
          <RadioGroupItem value="trash" className="mt-0.5" />
          <span className="flex flex-col gap-0.5">
            {m.projects.trashTasks(total)}
            <span className="text-muted-foreground text-xs">{m.projects.trashHint(total)}</span>
          </span>
        </Label>
      </RadioGroup>
      <p className="text-muted-foreground bg-muted/60 rounded-md px-3 py-2 text-xs">{m.projects.unassignNote(total)}</p>
    </>
  )
}

export function DeleteProjectDialog({ project, total, open, onOpenChange }: DeleteProjectDialogProps): ReactElement {
  const m = useMessages()
  const [fate, setFate] = useState<ProjectTasksFate>('unassign')
  const choose = useCallback((value: string) => {
    if (isFate(value)) {
      setFate(value)
    }
  }, [])
  const confirm = useCallback(() => {
    onOpenChange(false)
    void deleteProject(project.id, fate)
  }, [onOpenChange, project.id, fate])
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{m.projects.removeTitle(project.name)}</DialogTitle>
          <DialogDescription>{m.projects.removeBody(total)}</DialogDescription>
        </DialogHeader>
        {total === 0 ? null : <TaskFateChoice total={total} fate={fate} onChange={choose} />}
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">{m.trash.cancel}</Button>
          </DialogClose>
          <Button variant="destructive" onClick={confirm}>
            {m.projects.confirmRemove}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
