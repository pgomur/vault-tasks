import { Link, useMatchRoute } from '@tanstack/react-router'
import { CalendarDays, Folder, House, List, Lock, type LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import type { Messages } from '@/i18n/en'
import { useMessages } from '@/i18n/locale'
import { NAV_ITEM } from './nav-styles'
import { useCloseOnNavigate } from './use-close-on-navigate'

type NavPath = '/' | '/calendar' | '/all' | '/projects' | '/backups'

interface NavEntry {
  to: NavPath
  icon: LucideIcon
  label: (m: Messages) => string
}

const ENTRIES: readonly NavEntry[] = [
  { to: '/', icon: House, label: (m) => m.nav.home },
  { to: '/calendar', icon: CalendarDays, label: (m) => m.nav.upcoming },
  { to: '/all', icon: List, label: (m) => m.nav.all },
  { to: '/projects', icon: Folder, label: (m) => m.nav.projects },
  { to: '/backups', icon: Lock, label: (m) => m.pages.backupsTitle },
]

function NavItem({ entry, onNavigate }: { entry: NavEntry; onNavigate: () => void }): ReactElement {
  const m = useMessages()
  const matchRoute = useMatchRoute()
  const Icon = entry.icon
  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={matchRoute({ to: entry.to }) !== false}
        tooltip={entry.label(m)}
        className={NAV_ITEM}
      >
        <Link to={entry.to} onClick={onNavigate}>
          <Icon aria-hidden="true" />
          {entry.label(m)}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function SidebarNav(): ReactElement {
  const m = useMessages()
  const onNavigate = useCloseOnNavigate()
  return (
    <SidebarGroup>
      <SidebarGroupContent>
        <nav aria-label={m.nav.views}>
          <SidebarMenu>
            {ENTRIES.map((entry) => (
              <NavItem key={entry.to} entry={entry} onNavigate={onNavigate} />
            ))}
          </SidebarMenu>
        </nav>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
