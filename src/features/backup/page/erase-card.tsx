import { Trash2 } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMessages } from '@/i18n/locale'
import { EraseDialog } from './erase-dialog'
import { useErase } from './use-erase'

export function EraseCard(): ReactElement {
  const m = useMessages()
  const erase = useErase()
  return (
    <Card className="border-destructive/40 py-4 shadow-none">
      <CardContent className="flex flex-col gap-3 px-4 sm:flex-row sm:items-center">
        <span className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-full">
          <Trash2 aria-hidden="true" className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="font-medium">{m.vault.erase.title}</h2>
          <span className="text-muted-foreground text-sm">{m.vault.erase.hint}</span>
        </span>
        <Button variant="destructive" onClick={erase.show} className="sm:min-w-28">
          {m.vault.erase.action}
        </Button>
      </CardContent>
      {erase.open ? (
        <EraseDialog open busy={erase.busy} onOpenChange={erase.onOpenChange} onConfirm={erase.confirm} />
      ) : null}
    </Card>
  )
}
