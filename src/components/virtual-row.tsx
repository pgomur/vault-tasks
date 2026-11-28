import { type ReactElement, type ReactNode, useMemo } from 'react'

interface VirtualRowProps {
  index: number
  offset: number
  measure: (element: HTMLLIElement | null) => void
  children: ReactNode
}

export function VirtualRow({ index, offset, measure, children }: VirtualRowProps): ReactElement {
  const style = useMemo(() => ({ transform: `translateY(${offset}px)` }), [offset])
  return (
    <li ref={measure} data-index={index} className="absolute top-0 left-0 w-full" style={style}>
      {children}
    </li>
  )
}
