import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { Selection } from './selection-context'
import { addedOnSide, rangeBetween, toggled } from './selection-range'

function useEscapeToClear(active: boolean, clear: () => void): void {
  useEffect(() => {
    const onKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && active && document.querySelector('[role="dialog"], [role="menu"]') === null) {
        clear()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [active, clear])
}

function apply(
  current: ReadonlySet<string>,
  ids: readonly string[],
  on: boolean,
  trashed: ReadonlySet<string>,
  target: string,
): Set<string> {
  return on ? addedOnSide(current, ids, trashed, target) : toggled(current, ids, false)
}

export function useSelectionState(order: readonly string[], trashed: ReadonlySet<string>, enabled: boolean): Selection {
  const [raw, setRaw] = useState<ReadonlySet<string>>(() => new Set())
  const [mode, setModeState] = useState(false)
  const anchor = useRef<string | null>(null)
  const selected = useMemo(() => new Set(order.filter((id) => raw.has(id))), [order, raw])
  const toggle = useCallback(
    (id: string, range: boolean) => {
      const ids = range && anchor.current !== null ? rangeBetween(order, anchor.current, id) : [id]
      const on = range ? true : !raw.has(id)
      anchor.current = id
      setRaw((current) => apply(current, ids, on, trashed, id))
    },
    [order, raw, trashed],
  )
  const setMany = useCallback(
    (ids: readonly string[], on: boolean) => {
      const [first] = ids
      if (first !== undefined) {
        setRaw((current) => apply(current, ids, on, trashed, first))
      }
    },
    [trashed],
  )
  const clear = useCallback(() => {
    anchor.current = null
    setRaw(new Set())
    setModeState(false)
  }, [])
  const setMode = useCallback(
    (on: boolean) => {
      if (on) {
        setModeState(true)
      } else {
        clear()
      }
    },
    [clear],
  )
  useEscapeToClear(selected.size > 0 || mode, clear)
  return useMemo(
    () => ({ enabled, mode, selected, setMode, toggle, setMany, clear }),
    [enabled, mode, selected, setMode, toggle, setMany, clear],
  )
}
