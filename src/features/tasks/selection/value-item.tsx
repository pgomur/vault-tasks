import { type ReactElement, type ReactNode, useCallback } from 'react'
import { DropdownMenuItem } from '@/components/ui/dropdown-menu'

interface ValueItemProps<T> {
  value: T
  onPick: (value: T) => void
  children: ReactNode
}

export function ValueItem<T>({ value, onPick, children }: ValueItemProps<T>): ReactElement {
  const onSelect = useCallback(() => {
    onPick(value)
  }, [onPick, value])
  return <DropdownMenuItem onSelect={onSelect}>{children}</DropdownMenuItem>
}
