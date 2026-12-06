import { type ChangeEvent, type KeyboardEvent, useCallback, useState } from 'react'

interface EnterDraft {
  draft: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
}

export function useEnterDraft(submit: (draft: string) => void): EnterDraft {
  const [draft, setDraft] = useState('')
  const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setDraft(event.target.value)
  }, [])
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key !== 'Enter') {
        return
      }
      event.preventDefault()
      if (draft.trim() !== '') {
        submit(draft)
      }
      setDraft('')
    },
    [draft, submit],
  )
  return { draft, onChange, onKeyDown }
}
