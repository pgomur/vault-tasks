import { type RefObject, useEffect, useState } from 'react'

export interface ElementSize {
  width: number
  height: number
}

const EMPTY: ElementSize = { width: 0, height: 0 }

export function useElementSize(target: RefObject<HTMLElement | null>): ElementSize {
  const [size, setSize] = useState(EMPTY)
  useEffect(() => {
    const element = target.current
    const observer = new ResizeObserver((entries) => {
      const box = entries[0]?.contentRect
      setSize(box === undefined ? EMPTY : { width: box.width, height: box.height })
    })
    if (element !== null) {
      observer.observe(element)
    }
    return () => {
      observer.disconnect()
    }
  }, [target])
  return size
}
