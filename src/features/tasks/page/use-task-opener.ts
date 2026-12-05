import { type MouseEvent, useCallback, useMemo } from 'react'
import { useTaskKey } from '@/features/tasks/keys/task-keys-context'
import { openTaskInNewTab } from './task-link'

export interface TaskOpener {
  onClick: (event: MouseEvent) => void
  onAuxClick: (event: MouseEvent) => void
}

export function useTaskOpener(id: string, onSelect: (id: string) => void): TaskOpener {
  const key = useTaskKey(id)
  const onClick = useCallback(
    (event: MouseEvent) => {
      if (event.ctrlKey || event.metaKey) {
        openTaskInNewTab(key)
        return
      }
      onSelect(id)
    },
    [key, id, onSelect],
  )
  const onAuxClick = useCallback(
    (event: MouseEvent) => {
      if (event.button === 1) {
        event.preventDefault()
        openTaskInNewTab(key)
      }
    },
    [key],
  )
  return useMemo(() => ({ onClick, onAuxClick }), [onClick, onAuxClick])
}
