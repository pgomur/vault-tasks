import { PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import { useSidebar } from '@/components/ui/sidebar'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useMessages } from '@/i18n/locale'

export function SidebarToggle(): ReactElement | null {
  const m = useMessages()
  const { state, isMobile, toggleSidebar } = useSidebar()
  if (isMobile) {
    return null
  }
  const collapsed = state === 'collapsed'
  const label = collapsed ? m.nav.expand : m.nav.collapse
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleSidebar}
          aria-label={label}
          aria-expanded={!collapsed}
          className="text-muted-foreground hover:text-foreground size-8 shrink-0"
        >
          {collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  )
}
