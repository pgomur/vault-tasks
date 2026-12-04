import { SlidersHorizontal } from 'lucide-react'
import { type ReactElement, Suspense, lazy, useCallback, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'

const LazyCustomizeSheet = lazy(async () => ({
  default: (await import('./customize/customize-sheet')).CustomizeSheet,
}))

export function HomeCustomizeButton({ projects }: { projects: readonly Project[] }): ReactElement {
  const m = useMessages()
  const [open, setOpen] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const show = useCallback(() => {
    setLoaded(true)
    setOpen(true)
  }, [])
  return (
    <>
      <Button variant="outline" size="icon" aria-label={m.customize.open} title={m.customize.open} onClick={show}>
        <SlidersHorizontal aria-hidden="true" />
      </Button>
      {loaded ? (
        <Suspense fallback={null}>
          <LazyCustomizeSheet open={open} onOpenChange={setOpen} projects={projects} />
        </Suspense>
      ) : null}
    </>
  )
}
