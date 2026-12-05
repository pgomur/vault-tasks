import '@/lib/zod-setup'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { type UseFormReturn, useForm } from 'react-hook-form'
import { z } from 'zod'
import { PROJECT_NAME_MAX } from '@/db/limits'
import { PROJECT_COLORS } from '@/db/projects'

export const projectSchema = z.object({
  name: z.string().trim().min(1, 'nameRequired').max(PROJECT_NAME_MAX, 'nameTooLong'),
  color: z.enum(PROJECT_COLORS),
})

export type ProjectValues = z.infer<typeof projectSchema>

const DEFAULTS: ProjectValues = { name: '', color: PROJECT_COLORS[0] }

function initialValues(initial: ProjectValues | undefined): ProjectValues {
  return initial ?? DEFAULTS
}

export function useProjectForm(open: boolean, initial?: ProjectValues): UseFormReturn<ProjectValues> {
  const form = useForm<ProjectValues>({ resolver: zodResolver(projectSchema), defaultValues: initialValues(initial) })
  useEffect(() => {
    if (open) {
      form.reset(initialValues(initial))
    }
  }, [open, form, initial])
  return form
}

export function toProjectValues(name: string, color: string): ProjectValues {
  const parsed = projectSchema.safeParse({ name, color })
  return parsed.success ? parsed.data : { name, color: DEFAULTS.color }
}
