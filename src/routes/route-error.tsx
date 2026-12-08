import { TriangleAlert } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'

function reload(): void {
  globalThis.location.reload()
}

export function RouteError(): ReactElement {
  const m = useMessages()
  return (
    <main className="flex min-h-[60svh] flex-1 items-center justify-center p-6">
      <div role="alert" className="flex max-w-md flex-col items-center gap-3 text-center">
        <TriangleAlert aria-hidden="true" className="text-destructive size-8" />
        <h1 className="text-lg font-semibold">{m.app.errorTitle}</h1>
        <p className="text-muted-foreground text-sm">{m.app.errorBody}</p>
        <Button onClick={reload}>{m.app.reload}</Button>
      </div>
    </main>
  )
}
