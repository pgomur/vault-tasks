import { Link, useMatchRoute } from '@tanstack/react-router'
import { CalendarDays, CircleCheck, List, Sun } from 'lucide-react'
import type { ReactElement } from 'react'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import type { SidebarCounts } from '@/features/tasks/store/task-aggregates'
import { useMessages } from '@/i18n/locale'
import { NAV_BADGE, NAV_ITEM } from './nav-styles'
import { useCloseOnNavigate } from './use-close-on-navigate'

function Count({ value }: { value: number }): ReactElement | null {
  return value === 0 ? null : <SidebarMenuBadge className={NAV_BADGE}>{value}</SidebarMenuBadge>
}

export function SidebarNav({ counts }: { counts: SidebarCounts }): ReactElement {
  const m = useMessages()
  const matchRoute = useMatchRoute()
  const onNavigate = useCloseOnNavigate()
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <nav aria-label={m.nav.views}>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={matchRoute({ to: '/' }) !== false} className={NAV_ITEM}>
                <Link to="/" onClick={onNavigate}>
                  <Sun aria-hidden="true" />
                  {m.nav.today}
                </Link>
              </SidebarMenuButton>
              <Count value={counts.today} />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={matchRoute({ to: '/upcoming' }) !== false} className={NAV_ITEM}>
                <Link to="/upcoming" onClick={onNavigate}>
                  <CalendarDays aria-hidden="true" />
                  {m.nav.upcoming}
                </Link>
              </SidebarMenuButton>
              <Count value={counts.upcoming} />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={matchRoute({ to: '/all' }) !== false} className={NAV_ITEM}>
                <Link to="/all" onClick={onNavigate}>
                  <List aria-hidden="true" />
                  {m.nav.all}
                </Link>
              </SidebarMenuButton>
              <Count value={counts.all} />
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild isActive={matchRoute({ to: '/completed' }) !== false} className={NAV_ITEM}>
                <Link to="/completed" onClick={onNavigate}>
                  <CircleCheck aria-hidden="true" />
                  {m.nav.completed}
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </nav>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
