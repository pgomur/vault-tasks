import { type ReactElement, useCallback, useId } from 'react'
import { Field, FieldLabel } from '@/components/ui/field'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { MAX_ROWS } from '@/features/tasks/home/activity'
import { ACTIVITY_PERIODS, type ActivityPeriod } from '@/features/tasks/home/home-settings'
import { updateHomeSettings } from '@/features/tasks/home/home-settings-store'
import { useMessages } from '@/i18n/locale'

const LIMITS = Array.from({ length: MAX_ROWS }, (_, index) => index + 1)

interface SegmentedOptionProps<T extends number> {
  label: string
  options: readonly T[]
  value: T
  format: (option: T) => string
  onChange: (option: T) => void
}

function SegmentedOption<T extends number>({
  label,
  options,
  value,
  format,
  onChange,
}: SegmentedOptionProps<T>): ReactElement {
  const labelId = useId()
  const onValueChange = useCallback(
    (next: string) => {
      const option = options.find((candidate) => String(candidate) === next)
      if (option !== undefined) {
        onChange(option)
      }
    },
    [options, onChange],
  )
  return (
    <Field>
      <FieldLabel id={labelId}>{label}</FieldLabel>
      <ToggleGroup
        type="single"
        variant="outline"
        value={String(value)}
        onValueChange={onValueChange}
        aria-labelledby={labelId}
        className="w-full"
      >
        {options.map((option) => (
          <ToggleGroupItem key={option} value={String(option)} className="flex-1">
            {format(option)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
  )
}

function setPeriod(completedDays: ActivityPeriod): void {
  updateHomeSettings((settings) => ({ ...settings, completedDays }))
}

function setLimit(projectLimit: number): void {
  updateHomeSettings((settings) => ({ ...settings, projectLimit }))
}

export function PeriodOption({ value }: { value: ActivityPeriod }): ReactElement {
  const m = useMessages()
  return (
    <SegmentedOption
      label={m.customize.period}
      options={ACTIVITY_PERIODS}
      value={value}
      format={m.customize.days}
      onChange={setPeriod}
    />
  )
}

export function LimitOption({ value }: { value: number }): ReactElement {
  const m = useMessages()
  return (
    <SegmentedOption
      label={m.customize.projectLimit}
      options={LIMITS}
      value={value}
      format={String}
      onChange={setLimit}
    />
  )
}
