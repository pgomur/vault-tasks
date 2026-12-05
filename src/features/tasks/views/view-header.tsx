import { Plus } from 'lucide-react'
import type { ReactElement, ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useMessages } from '@/i18n/locale'
import { ViewToggle } from './view-toggle'

interface ViewHeaderProps {
  title: string
  subtitle: string
  showToggle: boolean
  extra: ReactNode
  onNewTask: () => void
}

export function ViewHeader({ title, subtitle, showToggle, extra, onNewTask }: ViewHeaderProps): ReactElement {
  const m = useMessages()
  useDocumentTitle(title)
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h1 className="text-3xl font-semibold tracking-tight lg:text-[26px]">{title}</h1>
        {subtitle === '' ? null : <p className="text-muted-foreground text-sm">{subtitle}</p>}
      </div>
      <div className={showToggle ? 'flex w-full items-center gap-2.5 lg:w-auto' : 'flex items-center gap-2.5'}>
        {showToggle ? <ViewToggle className="w-full lg:w-auto" /> : null}
        {extra}
        <Button onClick={onNewTask} className="hidden lg:inline-flex">
          <Plus aria-hidden="true" />
          {m.list.newTask}
        </Button>
      </div>
    </header>
  )
}

export function NewTaskFab({ calendar, onClick }: { calendar: boolean; onClick: () => void }): ReactElement | null {
  const m = useMessages()
  if (calendar) {
    return null
  }
  return (
    <Button
      size="icon"
      onClick={onClick}
      aria-label={m.list.newTask}
      className="fixed right-5 bottom-24 z-30 size-14 rounded-2xl shadow-lg lg:hidden in-[body:has([data-select-mode=true])]:hidden [&_svg:not([class*='size-'])]:size-6"
    >
      <Plus aria-hidden="true" />
    </Button>
  )
}
