import { Link, useMatchRoute } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import type { ReactElement } from 'react'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { useMessages } from '@/i18n/locale'
import { NAV_ITEM } from './nav-styles'
import { useCloseOnNavigate } from './use-close-on-navigate'

export function SidebarSettings(): ReactElement {
  const m = useMessages()
  const matchRoute = useMatchRoute()
  const onNavigate = useCloseOnNavigate()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton asChild isActive={matchRoute({ to: '/settings' }) !== false} className={NAV_ITEM}>
          <Link to="/settings" onClick={onNavigate}>
            <Settings aria-hidden="true" />
            {m.nav.settings}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
