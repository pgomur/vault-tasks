import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { useSelection } from './selection-context'

export function SelectModeButton(): ReactElement | null {
  const m = useMessages()
  const { enabled, mode, setMode } = useSelection()
  const onClick = useCallback(() => {
    setMode(!mode)
  }, [setMode, mode])
  if (!enabled) {
    return null
  }
  return (
    <Button
      variant="ghost"
      size="sm"
      className="ml-auto h-8 lg:hidden"
      onClick={onClick}
      aria-pressed={mode}
      data-select-mode={mode}
    >
      {mode ? m.selection.stop : m.selection.start}
    </Button>
  )
}
