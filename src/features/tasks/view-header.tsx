import { Plus } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { ViewToggle } from './view-toggle'

interface ViewHeaderProps {
  title: string
  subtitle: string
  onNewTask: () => void
}

export function ViewHeader({ title, subtitle, onNewTask }: ViewHeaderProps): ReactElement {
  const m = useMessages()
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h1 className="text-3xl font-semibold tracking-tight lg:text-[26px]">{title}</h1>
        <p className="text-muted-foreground text-sm">{subtitle}</p>
      </div>
      <div className="flex w-full items-center gap-2.5 lg:w-auto">
        <ViewToggle className="w-full lg:w-auto" />
        <Button onClick={onNewTask} className="hidden lg:inline-flex">
          <Plus aria-hidden="true" />
          {m.list.newTask}
        </Button>
      </div>
    </header>
  )
}

export function NewTaskFab({ onClick }: { onClick: () => void }): ReactElement {
  const m = useMessages()
  return (
    <Button
      size="icon"
      onClick={onClick}
      aria-label={m.list.newTask}
      className="fixed right-5 bottom-24 z-30 size-14 rounded-2xl shadow-lg lg:hidden [&_svg:not([class*='size-'])]:size-6"
    >
      <Plus aria-hidden="true" />
    </Button>
  )
}
