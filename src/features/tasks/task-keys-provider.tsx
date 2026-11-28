import type { ReactElement, ReactNode } from 'react'
import { TaskKeysContext } from './task-keys-context'
import { useTaskSnapshot } from './task-store'

export function TaskKeysProvider({ children }: { children: ReactNode }): ReactElement {
  const sortedHex = useTaskSnapshot()?.sortedHex ?? null
  return <TaskKeysContext value={sortedHex}>{children}</TaskKeysContext>
}
