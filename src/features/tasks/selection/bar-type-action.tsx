import { Shapes } from 'lucide-react'
import type { ReactElement } from 'react'
import { TASK_TYPES } from '@/db/types'
import { TypeIcon } from '@/features/tasks/shared/type-icon'
import { useMessages } from '@/i18n/locale'
import { BarMenu } from './bar-menu'
import type { Bulk } from './use-bulk'
import { ValueItem } from './value-item'

const TYPE_ICON = <Shapes aria-hidden="true" />

export function TypeAction({ bulk }: { bulk: Bulk }): ReactElement {
  const m = useMessages()
  return (
    <BarMenu id="type" icon={TYPE_ICON} label={m.selection.type}>
      {TASK_TYPES.map((type) => (
        <ValueItem key={type} value={type} onPick={bulk.setType}>
          <TypeIcon type={type} decorative />
          {m.types[type]}
        </ValueItem>
      ))}
    </BarMenu>
  )
}
