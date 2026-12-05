import { X } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { useSelection } from './selection-context'

export function BarDivider({ className }: { className?: string }): ReactElement {
  return (
    <Separator orientation="vertical" className={cn('mx-0.5 data-[orientation=vertical]:h-5 sm:mx-1', className)} />
  )
}

export function BarClose(): ReactElement {
  const m = useMessages()
  const { clear } = useSelection()
  return (
    <Button variant="ghost" size="icon" className="size-8 max-sm:hidden" onClick={clear} aria-label={m.selection.close}>
      <X aria-hidden="true" />
    </Button>
  )
}
