import { type RefObject, useLayoutEffect, useState } from 'react'

function offsetWithin(element: HTMLElement, container: HTMLElement): number {
  return Math.round(element.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop)
}

export function useContainerScrollMargin(ref: RefObject<HTMLElement | null>, container: HTMLElement): number {
  const [margin, setMargin] = useState(0)
  useLayoutEffect(() => {
    const update = (): void => {
      const element = ref.current
      if (element !== null) {
        setMargin(offsetWithin(element, container))
      }
    }
    const observer = new ResizeObserver(update)
    observer.observe(container)
    for (const child of container.children) {
      observer.observe(child)
    }
    update()
    return () => {
      observer.disconnect()
    }
  }, [ref, container])
  return margin
}
