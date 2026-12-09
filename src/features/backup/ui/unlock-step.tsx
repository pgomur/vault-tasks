import { type ReactElement, type SyntheticEvent, useCallback, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/field'
import { useMessages } from '@/i18n/locale'
import type { VaultErrorCode } from '../vtsk/errors'
import type { VaultSecret } from '../worker/protocol'
import { SecretInput } from './secret-input'
import type { BackupSource } from './use-import-flow'

interface UnlockStepProps {
  source: BackupSource
  error: VaultErrorCode | null
  initialKind: VaultSecret['kind']
  onUnlock: (source: BackupSource, secret: VaultSecret) => void
}

export function UnlockStep({ source, error, initialKind, onUnlock }: UnlockStepProps): ReactElement {
  const m = useMessages()
  const [kind, setKind] = useState<VaultSecret['kind']>(initialKind)
  const [value, setValue] = useState('')
  const [visible, setVisible] = useState(false)
  const hasRecovery = source.header.keys.some((slot) => slot.kind === 'recovery')
  const submit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()
      if (value !== '') {
        onUnlock(source, { kind, value })
      }
    },
    [kind, onUnlock, source, value],
  )
  const switchKind = useCallback(() => {
    setKind((current) => (current === 'password' ? 'recovery' : 'password'))
    setValue('')
  }, [])
  const toggleVisible = useCallback(() => {
    setVisible((current) => !current)
  }, [])
  const label = kind === 'password' ? m.vault.password : m.vault.recoveryKey
  return (
    <form id="vault-import-form" onSubmit={submit} noValidate className="flex flex-col gap-3">
      <Field data-invalid={error !== null}>
        <FieldLabel htmlFor="vault-secret">{label}</FieldLabel>
        <SecretInput
          id="vault-secret"
          value={value}
          visible={visible || kind === 'recovery'}
          invalid={error !== null}
          autoComplete={kind === 'password' ? 'current-password' : 'off'}
          onChange={setValue}
          onToggle={kind === 'password' ? toggleVisible : undefined}
        />
        {error === null ? null : <FieldError>{m.vault.errors[error]}</FieldError>}
        {hasRecovery ? null : <FieldDescription>{m.vault.noRecoverySlot}</FieldDescription>}
      </Field>
      {hasRecovery ? (
        <Button type="button" variant="link" size="sm" className="h-auto self-start p-0" onClick={switchKind}>
          {kind === 'password' ? m.vault.useRecovery : m.vault.usePassword}
        </Button>
      ) : null}
    </form>
  )
}
