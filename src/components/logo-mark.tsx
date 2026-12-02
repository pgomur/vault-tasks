import type { ReactElement } from 'react'

interface LogoMarkProps {
  className?: string
}

export function LogoMark({ className }: LogoMarkProps): ReactElement {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M9.47 23 4.56 9H7.7L9.97 15.81Q10.37 17.08 10.81 18.57Q11.25 20.06 11.77 21.81H10.93Q11.43 20.06 11.85 18.57Q12.28 17.08 12.66 15.81L14.86 9H17.96L13.16 23ZM15.75 11.48V9H27.13V11.48H22.89V23H20V11.48Z" />
    </svg>
  )
}
