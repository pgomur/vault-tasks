import { ChartArea, ChartColumn } from 'lucide-react'
import { type ReactElement, type ReactNode, useCallback } from 'react'
import { useHomeSettings } from '@/features/tasks/home/home-settings-store'
import { useMessages } from '@/i18n/locale'
import { PeriodOption } from './chart-options'
import { ChartToggle } from './chart-toggle'
import { SettingsBlock } from './settings-block'

const FLOW_ICON = <ChartArea aria-hidden="true" />
const STATUS_ICON = <ChartColumn aria-hidden="true" />

export function FlowChartBlock(): ReactElement {
  const m = useMessages()
  const { charts, completedDays } = useHomeSettings()
  const action = useCallback(
    (labelId: string): ReactNode => <ChartToggle chart="flow" checked={charts.flow} labelId={labelId} />,
    [charts.flow],
  )
  return (
    <SettingsBlock icon={FLOW_ICON} title={m.home.flow} description={m.customize.flowHint} action={action}>
      {charts.flow ? <PeriodOption value={completedDays} /> : null}
    </SettingsBlock>
  )
}

export function StatusChartBlock(): ReactElement {
  const m = useMessages()
  const { charts } = useHomeSettings()
  const action = useCallback(
    (labelId: string): ReactNode => <ChartToggle chart="status" checked={charts.status} labelId={labelId} />,
    [charts.status],
  )
  return (
    <SettingsBlock icon={STATUS_ICON} title={m.home.statusTitle} description={m.customize.statusHint} action={action} />
  )
}
