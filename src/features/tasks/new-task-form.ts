import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { type UseFormReturn, useForm } from 'react-hook-form'
import type { NewTask } from '@/db/tasks'
import { type NewTaskValues, initialNewTaskValues, newTaskSchema } from './new-task-schema'

export function useNewTaskForm(
  open: boolean,
  defaults: Omit<NewTask, 'title'> | undefined,
): UseFormReturn<NewTaskValues> {
  const form = useForm<NewTaskValues>({
    resolver: zodResolver(newTaskSchema),
    defaultValues: initialNewTaskValues(defaults),
  })
  useEffect(() => {
    if (open) {
      form.reset(initialNewTaskValues(defaults))
    }
  }, [open, defaults, form])
  return form
}
