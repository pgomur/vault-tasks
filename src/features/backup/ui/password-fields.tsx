import { WandSparkles } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { useMessages } from '@/i18n/locale'
import { SecretInput } from './secret-input'
import { StrengthMeter } from './strength-meter'
import type { PasswordState } from './use-password-state'

export function PasswordFields({ state, showErrors }: { state: PasswordState; showErrors: boolean }): ReactElement {
  const m = useMessages()
  const problem = showErrors ? state.problem : null
  const mismatch = problem === 'mismatch'
  return (
    <FieldGroup className="gap-4">
      <Field data-invalid={problem !== null && !mismatch}>
        <div className="flex items-center justify-between gap-2">
          <FieldLabel htmlFor="vault-password">{m.vault.password}</FieldLabel>
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto p-0"
            disabled={state.suggest === null}
            onClick={state.suggest ?? undefined}
          >
            <WandSparkles aria-hidden="true" />
            {m.vault.suggest}
          </Button>
        </div>
        <SecretInput
          id="vault-password"
          value={state.value}
          visible={state.visible}
          invalid={problem !== null && !mismatch}
          autoComplete="new-password"
          onChange={state.setValue}
          onToggle={state.toggleVisible}
        />
        <StrengthMeter score={state.score} />
        {problem === null || mismatch ? null : <FieldError>{m.vault[problem]}</FieldError>}
      </Field>
      <Field data-invalid={mismatch}>
        <FieldLabel htmlFor="vault-confirm">{m.vault.confirm}</FieldLabel>
        <SecretInput
          id="vault-confirm"
          value={state.confirm}
          visible={state.visible}
          invalid={mismatch}
          autoComplete="new-password"
          onChange={state.setConfirm}
        />
        {mismatch ? <FieldError>{m.vault.mismatch}</FieldError> : null}
      </Field>
    </FieldGroup>
  )
}
