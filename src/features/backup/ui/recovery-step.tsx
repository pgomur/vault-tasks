import { Check, Copy, Download } from 'lucide-react'
import { type ReactElement, useCallback, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { useCopyText } from '@/hooks/use-copy-text'
import { useMessages } from '@/i18n/locale'
import { downloadBlob } from '@/lib/download'
import { formatFullDate } from '@/lib/dates'

interface RecoveryStepProps {
  code: string
  onSavedChange: (saved: boolean) => void
}

export function RecoveryStep({ code, onSavedChange }: RecoveryStepProps): ReactElement {
  const m = useMessages()
  const id = useId()
  const [saved, setSaved] = useState(false)
  const { copied, copy } = useCopyText()
  const onCopy = useCallback(() => {
    copy(code)
  }, [code, copy])
  const onDownload = useCallback(() => {
    const text = m.vault.recoveryFile(code, formatFullDate(Date.now(), m.dates.locale))
    downloadBlob(new Blob([text], { type: 'text/plain' }), 'vault-tasks-recovery-key.txt')
  }, [code, m])
  const onCheck = useCallback(
    (checked: boolean | 'indeterminate') => {
      setSaved(checked === true)
      onSavedChange(checked === true)
    },
    [onSavedChange],
  )
  return (
    <div className="flex flex-col gap-4">
      <output
        aria-label={m.vault.recoveryKey}
        className="bg-muted rounded-lg px-4 py-3 text-center font-mono text-sm leading-relaxed tracking-wider select-all"
      >
        {code}
      </output>
      <div className="flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" onClick={onCopy}>
          {copied ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
          {copied ? m.vault.copied : m.vault.copy}
        </Button>
        <Button type="button" variant="outline" size="sm" onClick={onDownload}>
          <Download aria-hidden="true" />
          {m.vault.recoveryDownload}
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Checkbox id={id} checked={saved} onCheckedChange={onCheck} />
        <Label htmlFor={id}>{m.vault.recoverySaved}</Label>
      </div>
    </div>
  )
}
