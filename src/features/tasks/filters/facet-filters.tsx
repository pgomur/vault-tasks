import type { ReactElement } from 'react'
import type { Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import { FacetFilter } from './facet-filter'
import type { FilterVisibility, TaskFilter } from './task-filter'
import { useFacetOptions } from './use-facet-options'
import type { FilterHandlers } from './use-filter-handlers'

interface FacetFiltersProps {
  filter: TaskFilter
  on: FilterHandlers
  projects: readonly Project[]
  visible: FilterVisibility
}

export function FacetFilters({ filter, on, projects, visible }: FacetFiltersProps): ReactElement {
  const m = useMessages()
  const options = useFacetOptions(projects)
  return (
    <>
      {visible.status ? (
        <FacetFilter
          title={m.filters.status}
          options={options.statuses}
          selected={filter.statuses}
          onToggle={on.status}
        />
      ) : null}
      {visible.priority ? (
        <FacetFilter
          title={m.filters.priority}
          options={options.priorities}
          selected={filter.priorities}
          onToggle={on.priority}
        />
      ) : null}
      {visible.type ? (
        <FacetFilter title={m.filters.type} options={options.types} selected={filter.types} onToggle={on.type} />
      ) : null}
      {visible.project ? (
        <FacetFilter
          title={m.filters.project}
          options={options.projects}
          selected={filter.projects}
          onToggle={on.project}
        />
      ) : null}
    </>
  )
}
