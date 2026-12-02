import { Link, useMatchRoute } from '@tanstack/react-router'
import { CalendarDays, Folder, Lock, Sun } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { SidebarTrigger, useSidebar } from '@/components/ui/sidebar'
import { useMessages } from '@/i18n/locale'
import { ThemeToggle } from './theme-toggle'

const TAB =
  'h-full flex-col gap-0.5 rounded-lg text-[11px] font-normal text-muted-foreground [&_svg:not([class*=size-])]:size-5'
const ACTIVE_TAB = 'font-medium text-foreground [&_svg]:text-brand'

export function MobileHeader(): ReactElement {
  const m = useMessages()
  return (
    <header className="flex items-center justify-between px-2 pt-3 lg:hidden">
      <SidebarTrigger aria-label={m.nav.openMenu} className="size-11" />
      <ThemeToggle />
    </header>
  )
}

export function MobileNav(): ReactElement {
  const m = useMessages()
  const matchRoute = useMatchRoute()
  const { setOpenMobile } = useSidebar()
  const openProjects = useCallback(() => {
    setOpenMobile(true)
  }, [setOpenMobile])
  const tab = (active: boolean): string => (active ? `${TAB} ${ACTIVE_TAB}` : TAB)
  return (
    <nav
      aria-label={m.nav.mainNavigation}
      className="bg-sidebar fixed inset-x-0 bottom-0 z-30 grid h-20 grid-cols-4 gap-1 border-t px-2 pt-1.5 pb-5 lg:hidden"
    >
      <Button asChild variant="ghost" className={tab(matchRoute({ to: '/' }) !== false)}>
        <Link to="/">
          <Sun aria-hidden="true" />
          {m.nav.today}
        </Link>
      </Button>
      <Button asChild variant="ghost" className={tab(matchRoute({ to: '/upcoming' }) !== false)}>
        <Link to="/upcoming">
          <CalendarDays aria-hidden="true" />
          {m.nav.upcoming}
        </Link>
      </Button>
      <Button variant="ghost" onClick={openProjects} className={TAB}>
        <Folder aria-hidden="true" />
        {m.nav.projects}
      </Button>
      <Button asChild variant="ghost" className={tab(matchRoute({ to: '/backups' }) !== false)}>
        <Link to="/backups">
          <Lock aria-hidden="true" />
          {m.nav.backups}
        </Link>
      </Button>
    </nav>
  )
}
