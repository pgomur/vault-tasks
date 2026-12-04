import { CirclePlus } from 'lucide-react'
import { type ReactElement, type ReactNode, useCallback } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Separator } from '@/components/ui/separator'

export interface FacetOption<T> {
  value: T
  label: string
  icon: ReactNode
}

interface FacetFilterProps<T> {
  title: string
  options: ReadonlyArray<FacetOption<T>>
  selected: readonly T[]
  onToggle: (value: T) => void
}

interface FacetItemProps<T> {
  option: FacetOption<T>
  checked: boolean
  onToggle: (value: T) => void
}

function keepOpen(event: Event): void {
  event.preventDefault()
}

function FacetItem<T>({ option, checked, onToggle }: FacetItemProps<T>): ReactElement {
  const toggle = useCallback(() => {
    onToggle(option.value)
  }, [onToggle, option.value])
  return (
    <DropdownMenuCheckboxItem checked={checked} onCheckedChange={toggle} onSelect={keepOpen}>
      {option.icon}
      <span className="truncate">{option.label}</span>
    </DropdownMenuCheckboxItem>
  )
}

export function FacetFilter<T extends string | number>({
  title,
  options,
  selected,
  onToggle,
}: FacetFilterProps<T>): ReactElement {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-8 border-dashed">
          <CirclePlus aria-hidden="true" />
          {title}
          {selected.length === 0 ? null : (
            <>
              <Separator orientation="vertical" className="mx-0.5 data-[orientation=vertical]:h-4" />
              <Badge variant="secondary" className="rounded-sm px-1 font-normal">
                {selected.length}
              </Badge>
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuLabel>{title}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        {options.map((option) => (
          <FacetItem key={option.value} option={option} checked={selected.includes(option.value)} onToggle={onToggle} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
