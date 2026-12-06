import type { ReactElement } from 'react'
import { SelectContent, SelectItem } from '@/components/ui/select'
import { TASK_TYPES } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { TypeIcon } from './type-icon'

export function TypeOptions(): ReactElement {
  const m = useMessages()
  return (
    <SelectContent>
      {TASK_TYPES.map((type) => (
        <SelectItem key={type} value={type}>
          <TypeIcon type={type} decorative />
          {m.types[type]}
        </SelectItem>
      ))}
    </SelectContent>
  )
}
