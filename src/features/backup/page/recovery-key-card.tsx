import { KeyRound } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { useMessages } from '@/i18n/locale'
import { formatFullDate } from '@/lib/dates'
import { useRecoveryState } from '../data/use-vault-meta'

export function RecoveryKeyCard({ onRenew }: { onRenew: () => void }): ReactElement | null {
  const m = useMessages()
  const state = useRecoveryState()
  if (state === undefined) {
    return null
  }
  const { info } = state
  const status = state.outdated ? m.vault.keyOutdated : m.vault.keyNone
  return (
    <Card className="py-4 shadow-none">
      <CardContent className="flex flex-col gap-3 px-4 sm:flex-row sm:items-center">
        <span className="bg-muted text-muted-foreground flex size-10 shrink-0 items-center justify-center rounded-full">
          <KeyRound aria-hidden="true" className="size-5" />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="font-medium">{m.vault.keyCardTitle}</span>
          <span className="text-muted-foreground text-sm">
            {info === null ? status : m.vault.keyCreated(formatFullDate(info.createdAt, m.dates.locale))}
          </span>
          {info === null ? null : <span className="text-muted-foreground text-xs">{m.vault.keyRenewBody}</span>}
        </span>
        {info === null ? null : (
          <Button variant="outline" onClick={onRenew} className="sm:min-w-28">
            {m.vault.keyRenew}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
