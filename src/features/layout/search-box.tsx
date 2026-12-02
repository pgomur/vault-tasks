import { useNavigate } from '@tanstack/react-router'
import { Search } from 'lucide-react'
import { type ChangeEvent, type ReactElement, type SyntheticEvent, useCallback, useState } from 'react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useMessages } from '@/i18n/locale'
import { useCloseOnNavigate } from './use-close-on-navigate'

export function SearchBox(): ReactElement {
  const m = useMessages()
  const navigate = useNavigate()
  const closeOnNavigate = useCloseOnNavigate()
  const [query, setQuery] = useState('')
  const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
  }, [])
  const onSubmit = useCallback(
    (event: SyntheticEvent<HTMLFormElement>) => {
      event.preventDefault()
      void navigate({ to: '/search', search: { q: query } })
      closeOnNavigate()
    },
    [navigate, query, closeOnNavigate],
  )
  return (
    <search>
      <form onSubmit={onSubmit}>
        <InputGroup className="bg-background dark:bg-background h-9">
          <InputGroupAddon>
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={query}
            onChange={onChange}
            placeholder={m.nav.search}
            aria-label={m.nav.searchTasks}
            enterKeyHint="search"
            className="text-[15px] md:text-[15px]"
          />
        </InputGroup>
      </form>
    </search>
  )
}
