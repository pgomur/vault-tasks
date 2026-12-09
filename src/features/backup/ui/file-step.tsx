import { FileUp } from 'lucide-react'
import { type ChangeEvent, type ReactElement, useCallback, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { FieldError } from '@/components/ui/field'
import { useMessages } from '@/i18n/locale'
import type { VaultErrorCode } from '../vtsk/errors'

interface FileStepProps {
  error: VaultErrorCode | null
  onChoose: (file: Blob) => void
}

export function FileStep({ error, onChoose }: FileStepProps): ReactElement {
  const m = useMessages()
  const input = useRef<HTMLInputElement>(null)
  const open = useCallback(() => {
    input.current?.click()
  }, [])
  const change = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      event.target.value = ''
      if (file !== undefined) {
        onChoose(file)
      }
    },
    [onChoose],
  )
  return (
    <div className="flex flex-col items-start gap-3">
      <input
        ref={input}
        type="file"
        accept=".vtsk,application/x-vtsk"
        className="sr-only"
        tabIndex={-1}
        aria-label={m.vault.chooseFile}
        onChange={change}
      />
      <Button type="button" variant="outline" onClick={open}>
        <FileUp aria-hidden="true" />
        {m.vault.chooseFile}
      </Button>
      {error === null ? null : <FieldError>{m.vault.errors[error]}</FieldError>}
    </div>
  )
}
