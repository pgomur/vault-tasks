import { useState } from 'react'

export function useOpenSession(open: boolean): number {
  const [previous, setPrevious] = useState(open)
  const [session, setSession] = useState(0)
  if (open !== previous) {
    setPrevious(open)
    if (open) {
      setSession((value) => value + 1)
    }
  }
  return session
}
