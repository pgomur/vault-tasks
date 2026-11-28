import { Link } from '@tanstack/react-router'
import { CalendarDays, Folder, Lock, Menu, Sun } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { useMessages } from '@/i18n/locale'
import { AppSidebar } from './app-sidebar'
import { EXACT } from './nav-styles'
import { ThemeToggle } from './theme-toggle'

const tabClass =
  'text-muted-foreground flex flex-col items-center justify-center gap-0.5 text-[11px] data-[status=active]:font-medium data-[status=active]:text-foreground [&[data-status=active]>svg]:text-brand [&>svg]:size-5'

export function MobileHeader({ onOpenMenu }: { onOpenMenu: () => void }): ReactElement {
  const m = useMessages()
  return (
    <header className="flex items-center justify-between px-2 pt-3 lg:hidden">
      <Button variant="ghost" size="icon" onClick={onOpenMenu} aria-label={m.nav.openMenu} className="size-11">
        <Menu className="size-5" aria-hidden="true" />
      </Button>
      <ThemeToggle />
    </header>
  )
}

export function MobileNav({ onOpenProjects }: { onOpenProjects: () => void }): ReactElement {
  const m = useMessages()
  return (
    <nav
      aria-label={m.nav.mainNavigation}
      className="bg-sidebar fixed inset-x-0 bottom-0 z-30 grid h-20 grid-cols-4 border-t px-2 pt-1.5 pb-5 lg:hidden"
    >
      <Link to="/" activeOptions={EXACT} className={tabClass}>
        <Sun aria-hidden="true" />
        {m.nav.today}
      </Link>
      <Link to="/upcoming" className={tabClass}>
        <CalendarDays aria-hidden="true" />
        {m.nav.upcoming}
      </Link>
      <button type="button" onClick={onOpenProjects} className={tabClass}>
        <Folder aria-hidden="true" />
        {m.nav.projects}
      </button>
      <Link to="/backups" className={tabClass}>
        <Lock aria-hidden="true" />
        {m.nav.backups}
      </Link>
    </nav>
  )
}

export function MobileMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}): ReactElement {
  const m = useMessages()
  const close = useCallback(() => {
    onOpenChange(false)
  }, [onOpenChange])
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" aria-describedby={undefined} className="bg-sidebar">
        <SheetTitle className="sr-only">{m.nav.menu}</SheetTitle>
        <AppSidebar onNavigate={close} />
      </SheetContent>
    </Sheet>
  )
}
