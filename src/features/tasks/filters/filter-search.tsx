import { Search } from 'lucide-react'
import type { ChangeEvent, ReactElement } from 'react'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'

interface FilterSearchProps {
  value: string
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  placeholder: string
}

export function FilterSearch({ value, onChange, placeholder }: FilterSearchProps): ReactElement {
  return (
    <InputGroup className="h-8 w-full shadow-none sm:w-60">
      <InputGroupAddon>
        <Search aria-hidden="true" />
      </InputGroupAddon>
      <InputGroupInput
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label={placeholder}
        className="[&::-webkit-search-cancel-button]:appearance-none"
      />
    </InputGroup>
  )
}
