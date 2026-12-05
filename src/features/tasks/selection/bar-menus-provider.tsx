import { type ReactElement, type ReactNode, useMemo, useState } from 'react'
import { BarMenusContext } from './bar-menu-state'

export function BarMenusProvider({ children }: { children: ReactNode }): ReactElement {
  const [open, setOpen] = useState<string | null>(null)
  const value = useMemo(() => ({ open, setOpen }), [open])
  return <BarMenusContext.Provider value={value}>{children}</BarMenusContext.Provider>
}
