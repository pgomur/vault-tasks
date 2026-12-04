import { Search } from 'lucide-react'
import type { ChangeEvent, ReactElement } from 'react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { useMessages } from '@/i18n/locale'

interface FilterSearchProps {
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
}

export function FilterSearch({ value, onChange }: FilterSearchProps): ReactElement {
  const m = useMessages()
  return (
    <InputGroup className="h-8 w-full shadow-none sm:w-60">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={value}
        onChange={onChange}
        placeholder={m.filters.search}
        aria-label={m.filters.search}
        className="[&::-webkit-search-cancel-button]:appearance-none"
      />
    </InputGroup>
  )
}
