import { createContext, useContext } from 'react'

export interface Selection {
  enabled: boolean
  mode: boolean
  selected: ReadonlySet<string>
  setMode: (on: boolean) => void
  toggle: (id: string, range: boolean) => void
  setMany: (ids: readonly string[], on: boolean) => void
  clear: () => void
}

const NOTHING: ReadonlySet<string> = new Set()

const ignore = (): void => undefined

export const DISABLED_SELECTION: Selection = {
  enabled: false,
  mode: false,
  selected: NOTHING,
  setMode: ignore,
  toggle: ignore,
  setMany: ignore,
  clear: ignore,
}

export const SelectionContext = createContext<Selection>(DISABLED_SELECTION)

export function useSelection(): Selection {
  return useContext(SelectionContext)
}
