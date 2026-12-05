import type { ReactElement, ReactNode } from 'react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { BarButton } from './bar-button'
import { useBarMenu } from './bar-menu-state'

interface BarMenuProps {
  id: string
  icon: ReactNode
  label: string
  className?: string
  children: ReactNode
}

export function BarMenu({ id, icon, label, className, children }: BarMenuProps): ReactElement {
  const [open, onOpenChange] = useBarMenu(id)
  return (
    <DropdownMenu open={open} onOpenChange={onOpenChange} modal={false}>
      <DropdownMenuTrigger asChild>
        <BarButton icon={icon} label={label} />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className={className}>
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
