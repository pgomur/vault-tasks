import { useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { type ChangeEvent, type ReactElement, type SyntheticEvent, useCallback, useState } from 'react'
import { useMessages } from '@/i18n/locale'

export function SearchBox({ onNavigate }: { onNavigate?: (() => void) | undefined }): ReactElement {
  const m = useMessages()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
  }, [])
  const onSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()
      void navigate({ to: '/search', search: { q: query } })
      onNavigate?.()
    },
    [navigate, query, onNavigate],
  )
  return (
    <search>
      <form
        onSubmit={onSubmit}
        className="bg-background text-muted-foreground focus-within:border-ring flex h-[34px] items-center gap-2 rounded-lg border px-2.5"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={onChange}
          placeholder={m.nav.search}
          aria-label={m.nav.searchTasks}
          enterKeyHint="search"
          className="text-foreground placeholder:text-muted-foreground min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
      </form>
    </search>
  )
}
