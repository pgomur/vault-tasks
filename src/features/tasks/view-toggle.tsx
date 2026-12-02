import { Columns3, List } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'
import { isViewMode, setViewMode, useViewMode } from '@/lib/view-mode'

export function ViewToggle({ className }: { className?: string }): ReactElement {
  const m = useMessages()
  const mode = useViewMode()
  const onValueChange = useCallback((value: string) => {
    if (isViewMode(value)) {
      setViewMode(value)
    }
  }, [])
  return (
    <ToggleGroup
      type="single"
      variant="outline"
      value={mode}
      onValueChange={onValueChange}
      aria-label={m.list.view}
      className={cn('w-full lg:w-auto', className)}
    >
      <ToggleGroupItem value="list" className="h-11 flex-1 px-3 lg:h-8">
        <List aria-hidden="true" />
        {m.list.list}
      </ToggleGroupItem>
      <ToggleGroupItem value="board" className="h-11 flex-1 px-3 lg:h-8">
        <Columns3 aria-hidden="true" />
        {m.list.board}
      </ToggleGroupItem>
    </ToggleGroup>
  )
}
