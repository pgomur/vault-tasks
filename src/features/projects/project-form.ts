import '@/lib/zod-setup'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect } from 'react'
import { type UseFormReturn, useForm } from 'react-hook-form'
import { z } from 'zod'
import { PROJECT_COLORS } from '@/db/projects'

export const projectSchema = z.object({
  name: z.string().trim().min(1, 'nameRequired').max(60, 'nameTooLong'),
  color: z.enum(PROJECT_COLORS),
})

export type ProjectValues = z.infer<typeof projectSchema>

const DEFAULTS: ProjectValues = { name: '', color: PROJECT_COLORS[0] }

export function useProjectForm(open: boolean): UseFormReturn<ProjectValues> {
  const form = useForm<ProjectValues>({ resolver: zodResolver(projectSchema), defaultValues: DEFAULTS })
  useEffect(() => {
    if (open) {
      form.reset(DEFAULTS)
    }
  }, [open, form])
  return form
}
