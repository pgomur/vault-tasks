import { type RefObject, useLayoutEffect, useState } from 'react'

function documentTop(element: HTMLElement): number {
  return Math.round(element.getBoundingClientRect().top + window.scrollY)
}

export function useScrollMargin(ref: RefObject<HTMLElement | null>): number {
  const [margin, setMargin] = useState(0)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(() => {
      const element = ref.current
      if (element !== null) {
        setMargin(documentTop(element))
      }
    })
    observer.observe(document.body)
    return () => {
      observer.disconnect()
    }
  }, [ref])
  return margin
}
