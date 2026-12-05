import type { ReactElement, ReactNode } from 'react'

export function ReadOnly({ when, children }: { when: boolean; children: ReactNode }): ReactElement {
  return (
    <fieldset disabled={when} className="contents">
      {children}
    </fieldset>
  )
}
