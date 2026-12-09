import { useCallback, useMemo, useState } from 'react'
import { useStrengthKit } from './use-strength-kit'

export const MIN_PASSWORD_LENGTH = 8
export const MIN_SCORE = 3

export type PasswordProblem = 'tooShort' | 'tooWeak' | 'mismatch'

export interface PasswordState {
  value: string
  confirm: string
  visible: boolean
  score: number | null
  problem: PasswordProblem | null
  ready: boolean
  setValue: (value: string) => void
  setConfirm: (value: string) => void
  toggleVisible: () => void
  suggest: (() => void) | null
}

function findProblem(value: string, confirm: string, score: number | null): PasswordProblem | null {
  if (value.length < MIN_PASSWORD_LENGTH) {
    return 'tooShort'
  }
  if (score !== null && score < MIN_SCORE) {
    return 'tooWeak'
  }
  return value === confirm ? null : 'mismatch'
}

export function usePasswordState(): PasswordState {
  const kit = useStrengthKit()
  const [value, setValue] = useState('')
  const [confirm, setConfirm] = useState('')
  const [visible, setVisible] = useState(false)
  const score = useMemo(() => (kit === null || value === '' ? null : kit.score(value)), [kit, value])
  const problem = findProblem(value, confirm, score)
  const toggleVisible = useCallback(() => {
    setVisible((current) => !current)
  }, [])
  const suggest = useMemo(
    () =>
      kit === null
        ? null
        : () => {
            const phrase = kit.passphrase()
            setValue(phrase)
            setConfirm(phrase)
            setVisible(true)
          },
    [kit],
  )
  return {
    value,
    confirm,
    visible,
    score,
    problem,
    ready: kit !== null && problem === null,
    setValue,
    setConfirm,
    toggleVisible,
    suggest,
  }
}
