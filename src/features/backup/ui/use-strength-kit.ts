import { useEffect, useState } from 'react'
import { type StrengthKit, loadStrengthKit } from './strength'

export function useStrengthKit(): StrengthKit | null {
  const [kit, setKit] = useState<StrengthKit | null>(null)
  useEffect(() => {
    let alive = true
    void loadStrengthKit().then((loaded) => {
      if (alive) {
        setKit(loaded)
      }
      return loaded
    })
    return () => {
      alive = false
    }
  }, [])
  return kit
}
