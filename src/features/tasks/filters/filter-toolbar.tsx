import { X } from 'lucide-react'
import type { Dispatch, ReactElement, ReactNode, SetStateAction } from 'react'
import { Button } from '@/components/ui/button'
import type { Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { DateFilter } from './date-filter'
import { FacetFilters } from './facet-filters'
import { FilterSearch } from './filter-search'
import { type FilterVisibility, type TaskFilter, isFilterActive, visibleFilter } from './task-filter'
import { useFilterHandlers } from './use-filter-handlers'

interface FilterToolbarProps {
  filter: TaskFilter
  onChange: Dispatch<SetStateAction<TaskFilter>>
  projects: readonly Project[]
  visible: FilterVisibility
  today: string
  placeholder?: string
  trashed?: boolean
  extra?: ReactNode
}

export function FilterToolbar({
  filter,
  onChange,
  visible,
  today,
  projects,
  placeholder,
  trashed = false,
  extra,
}: FilterToolbarProps): ReactElement {
  const m = useMessages()
  const on = useFilterHandlers(onChange)
  return (
    <search aria-label={m.filters.label} className="flex flex-wrap items-center gap-2">
      <FilterSearch value={filter.text} onChange={on.text} placeholder={placeholder ?? m.filters.search} />
      <FacetFilters filter={filter} on={on} projects={projects} visible={visible} trashed={trashed} />
      {visible.date ? <DateFilter from={filter.dateFrom} to={filter.dateTo} today={today} onChange={on.dates} /> : null}
      {isFilterActive(visibleFilter(filter, visible)) ? (
        <Button variant="ghost" size="sm" className="h-8" onClick={on.reset}>
          {m.filters.reset}
          <X aria-hidden="true" />
        </Button>
      ) : null}
      {extra}
    </search>
  )
}
