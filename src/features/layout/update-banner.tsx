import { RefreshCw } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { applyUpdate, dismissUpdate, useWaitingWorker } from '@/lib/sw-update'

export function UpdateBanner(): ReactElement | null {
  const m = useMessages()
  const worker = useWaitingWorker()
  const update = useCallback(() => {
    if (worker !== null) {
      applyUpdate(worker, navigator.serviceWorker)
    }
  }, [worker])
  if (worker === null) {
    return null
  }
  return (
    <aside
      aria-label={m.app.updateReady}
      className="bg-popover text-popover-foreground fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 flex max-w-sm items-center gap-3 rounded-lg border p-3 shadow-lg"
    >
      <RefreshCw aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
      <span className="flex-1 text-sm">{m.app.updateReady}</span>
      <Button variant="ghost" size="sm" onClick={dismissUpdate}>
        {m.app.later}
      </Button>
      <Button size="sm" onClick={update}>
        {m.app.update}
      </Button>
    </aside>
  )
}
