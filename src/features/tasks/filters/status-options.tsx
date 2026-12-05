import { Trash2 } from 'lucide-react'
import { TASK_STATUSES } from '@/db/types'
import { STATUS_DOT_CLASS } from '@/features/tasks/shared/task-meta'
import type { Messages } from '@/i18n/en'
import { cn } from '@/lib/utils'
import type { FacetOption } from './facet-filter'
import type { StatusFacet } from './task-filter'

export function statusOptions(m: Messages, trashed: boolean): Array<FacetOption<StatusFacet>> {
  const options: Array<FacetOption<StatusFacet>> = TASK_STATUSES.map((status) => ({
    value: status,
    label: m.status[status],
    icon: <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full', STATUS_DOT_CLASS[status])} />,
  }))
  if (trashed) {
    options.push({
      value: 'trashed',
      label: m.views.trashed,
      icon: <Trash2 aria-hidden="true" className="text-muted-foreground" />,
    })
  }
  return options
}
