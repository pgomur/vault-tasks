import { Link, useMatchRoute } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import type { ReactElement } from 'react'
import { GithubIcon } from '@/components/github-icon'
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar'
import { useMessages } from '@/i18n/locale'
import { NAV_ITEM } from './nav-styles'
import { useCloseOnNavigate } from './use-close-on-navigate'

const GITHUB_URL = 'https://github.com/pgomur'

export function SidebarSettings(): ReactElement {
  const m = useMessages()
  const matchRoute = useMatchRoute()
  const onNavigate = useCloseOnNavigate()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <SidebarMenuButton
          asChild
          isActive={matchRoute({ to: '/settings' }) !== false}
          tooltip={m.nav.settings}
          className={NAV_ITEM}
        >
          <Link to="/settings" onClick={onNavigate}>
            <Settings aria-hidden="true" />
            {m.nav.settings}
          </Link>
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton asChild tooltip={m.nav.github} className={NAV_ITEM}>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            <GithubIcon />
            <span>{m.nav.github}</span>
          </a>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
