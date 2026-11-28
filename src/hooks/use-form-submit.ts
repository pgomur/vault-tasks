import { type SyntheticEvent, useCallback } from 'react'
import type { FieldValues, UseFormReturn } from 'react-hook-form'

export function useFormSubmit<T extends FieldValues>(
  form: UseFormReturn<T>,
  onValid: (values: T) => Promise<void>,
): (event: SyntheticEvent<HTMLFormElement>) => void {
  return useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      void form.handleSubmit(onValid)(event)
    },
    [form, onValid],
  )
}
