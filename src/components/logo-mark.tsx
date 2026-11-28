import type { ReactElement } from 'react'

interface LogoMarkProps {
  className?: string
}

export function LogoMark({ className }: LogoMarkProps): ReactElement {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3.5 7 5.2 8.7 8.4 5.3" />
      <path d="M11.5 7h9M3.5 12.5h17M3.5 18H15" />
    </svg>
  )
}
