import { Table } from 'lucide-react'
import type { ReactElement } from 'react'
import { FieldSeparator } from '@/components/ui/field'
import { COLUMN_KEYS, FILTER_KEYS, SECTION_KEYS } from '@/features/tasks/home/home-settings'
import { useHomeSettings } from '@/features/tasks/home/home-settings-store'
import { useMessages } from '@/i18n/locale'
import { FlagGroup } from './flag-group'
import { SettingsBlock } from './settings-block'
import { useFlagLabels } from './use-flag-labels'

const TABLE_ICON = <Table aria-hidden="true" />

export function TableBlock(): ReactElement {
  const m = useMessages()
  const { sections, columns, filters } = useHomeSettings()
  const labels = useFlagLabels()
  return (
    <SettingsBlock icon={TABLE_ICON} title={m.customize.table} description={m.customize.tableHint}>
      <FlagGroup
        group="sections"
        title={m.customize.sections}
        flags={SECTION_KEYS}
        labels={labels.sections}
        values={sections}
      />
      <FieldSeparator />
      <FlagGroup
        group="columns"
        title={m.customize.columns}
        flags={COLUMN_KEYS}
        labels={labels.columns}
        values={columns}
      />
      <FieldSeparator />
      <FlagGroup
        group="filters"
        title={m.customize.filters}
        flags={FILTER_KEYS}
        labels={labels.filters}
        values={filters}
      />
    </SettingsBlock>
  )
}
