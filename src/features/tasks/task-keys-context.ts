import { createContext, useContext } from 'react'
import { keyFromSorted, taskKey } from './task-key'

export const TaskKeysContext = createContext<readonly string[] | null>(null)

export function useTaskKey(id: string): string {
  const sortedHex = useContext(TaskKeysContext)
  return sortedHex === null ? taskKey(id) : keyFromSorted(sortedHex, id)
}
