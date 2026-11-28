import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { DialogClose, DialogFooter } from '@/components/ui/dialog'
import { useMessages } from '@/i18n/locale'

export function FormDialogFooter({ submitLabel }: { submitLabel: string }): ReactElement {
  const m = useMessages()
  return (
    <DialogFooter>
      <DialogClose asChild>
        <Button type="button" variant="outline">
          {m.common.cancel}
        </Button>
      </DialogClose>
      <Button type="submit">{submitLabel}</Button>
    </DialogFooter>
  )
}
