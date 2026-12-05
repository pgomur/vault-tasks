import { type Dispatch, type SetStateAction, createContext, useCallback, useContext } from 'react'

export interface BarMenus {
  open: string | null
  setOpen: Dispatch<SetStateAction<string | null>>
}

const ignore = (): void => undefined

export const BarMenusContext = createContext<BarMenus>({ open: null, setOpen: ignore })

function nextOpen(current: string | null, id: string, open: boolean): string | null {
  if (open) {
    return id
  }
  return current === id ? null : current
}

export function useBarMenu(id: string): [boolean, (open: boolean) => void] {
  const { open, setOpen } = useContext(BarMenusContext)
  const onOpenChange = useCallback(
    (next: boolean) => {
      setOpen((current) => nextOpen(current, id, next))
    },
    [setOpen, id],
  )
  return [open === id, onOpenChange]
}
