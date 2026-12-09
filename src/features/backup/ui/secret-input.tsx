import { Eye, EyeOff } from 'lucide-react'
import { type ChangeEvent, type ReactElement, useCallback } from 'react'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { useMessages } from '@/i18n/locale'

interface SecretInputProps {
  id: string
  value: string
  visible: boolean
  invalid: boolean
  autoComplete: string
  onChange: (value: string) => void
  onToggle?: () => void
}

export function SecretInput({
  id,
  value,
  visible,
  invalid,
  autoComplete,
  onChange,
  onToggle,
}: SecretInputProps): ReactElement {
  const m = useMessages()
  const change = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      onChange(event.target.value)
    },
    [onChange],
  )
  return (
    <InputGroup>
      <InputGroupInput
        id={id}
        type={visible ? 'text' : 'password'}
        value={value}
        onChange={change}
        autoComplete={autoComplete}
        spellCheck={false}
        aria-invalid={invalid}
      />
      {onToggle === undefined ? null : (
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" onClick={onToggle} aria-label={visible ? m.vault.hide : m.vault.show}>
            {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </InputGroupButton>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
