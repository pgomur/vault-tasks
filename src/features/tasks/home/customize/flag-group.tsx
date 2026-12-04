import { type ReactElement, useCallback } from 'react'
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Switch } from '@/components/ui/switch'
import { type FlagGroup as Group, setHomeFlag } from '@/features/tasks/home/home-settings-store'

interface FlagSwitchProps {
  group: Group
  flag: string
  label: string
  checked: boolean
}

function FlagSwitch({ group, flag, label, checked }: FlagSwitchProps): ReactElement {
  const id = `home-${group}-${flag}`
  const onCheckedChange = useCallback(
    (value: boolean) => {
      setHomeFlag(group, flag, value)
    },
    [group, flag],
  )
  return (
    <Field orientation="horizontal" className="justify-between">
      <FieldLabel htmlFor={id} className="font-normal">
        {label}
      </FieldLabel>
      <Switch id={id} checked={checked} onCheckedChange={onCheckedChange} />
    </Field>
  )
}

interface FlagGroupProps<K extends string> {
  group: Group
  title: string
  flags: readonly K[]
  labels: Readonly<Record<K, string>>
  values: Readonly<Record<K, boolean>>
}

export function FlagGroup<K extends string>({ group, title, flags, labels, values }: FlagGroupProps<K>): ReactElement {
  return (
    <FieldSet>
      <FieldLegend variant="label">{title}</FieldLegend>
      <FieldGroup className="gap-3">
        {flags.map((flag) => (
          <FlagSwitch key={flag} group={group} flag={flag} label={labels[flag]} checked={values[flag]} />
        ))}
      </FieldGroup>
    </FieldSet>
  )
}
