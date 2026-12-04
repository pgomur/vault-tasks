import { type ReactElement, useCallback } from 'react'
import { Switch } from '@/components/ui/switch'
import type { ChartKey } from '@/features/tasks/home/home-settings'
import { setHomeFlag } from '@/features/tasks/home/home-settings-store'

interface ChartToggleProps {
  chart: ChartKey
  checked: boolean
  labelId: string
}

export function ChartToggle({ chart, checked, labelId }: ChartToggleProps): ReactElement {
  const onCheckedChange = useCallback(
    (value: boolean) => {
      setHomeFlag('charts', chart, value)
    },
    [chart],
  )
  return <Switch aria-labelledby={labelId} checked={checked} onCheckedChange={onCheckedChange} className="mt-1" />
}
