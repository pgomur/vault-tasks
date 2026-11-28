import { Columns3, List } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { type ViewMode, setViewMode, useViewMode } from '@/lib/view-mode'

function ToggleButton({
  mode,
  active,
  label,
  children,
}: {
  mode: ViewMode
  active: boolean
  label: string
  children: ReactElement
}): ReactElement {
  const select = useCallback(() => {
    setViewMode(mode)
  }, [mode])
  return (
    <button
      type="button"
      onClick={select}
      aria-pressed={active}
      className={cn(
        'flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium lg:h-7 lg:flex-none lg:rounded-[7px] lg:text-[13px] [&>svg]:size-3.5',
        active ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground',
      )}
    >
      {children}
      {label}
    </button>
  )
}

export function ViewToggle({ className }: { className?: string }): ReactElement {
  const m = useMessages()
  const mode = useViewMode()
  return (
    <fieldset
      className={cn('bg-accent m-0 flex min-w-0 gap-0.5 rounded-[10px] border-0 p-[3px] lg:rounded-[9px]', className)}
    >
      <legend className="sr-only">{m.list.view}</legend>
      <ToggleButton mode="list" active={mode === 'list'} label={m.list.list}>
        <List aria-hidden="true" />
      </ToggleButton>
      <ToggleButton mode="board" active={mode === 'board'} label={m.list.board}>
        <Columns3 aria-hidden="true" />
      </ToggleButton>
    </fieldset>
  )
}
