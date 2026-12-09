import { type ChangeEvent, type ReactElement, useCallback, useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { useMessages } from '@/i18n/locale'
import { useEraseSummary } from './use-erase'

interface EraseDialogProps {
  open: boolean
  busy: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
}

export function EraseDialog({ open, busy, onOpenChange, onConfirm }: EraseDialogProps): ReactElement {
  const m = useMessages()
  const text = m.vault.erase
  const id = useId()
  const summary = useEraseSummary()
  const [typed, setTyped] = useState('')
  const change = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setTyped(event.target.value)
  }, [])
  const ready = typed.trim().toUpperCase() === text.word && !busy
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent showCloseButton={false} className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{text.confirmTitle}</DialogTitle>
          <DialogDescription>{text.confirmBody(summary)}</DialogDescription>
        </DialogHeader>
        <Field>
          <FieldLabel htmlFor={id}>{text.typeToConfirm(text.word)}</FieldLabel>
          <Input id={id} value={typed} onChange={change} autoComplete="off" spellCheck={false} />
        </Field>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={busy}>
              {m.common.cancel}
            </Button>
          </DialogClose>
          <Button variant="destructive" onClick={onConfirm} disabled={!ready}>
            {busy ? text.erasing : text.action}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
