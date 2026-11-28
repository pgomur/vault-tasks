import { Outlet } from '@tanstack/react-router'
import { type ReactElement, useCallback, useState } from 'react'
import { AppSidebar } from '@/features/layout/app-sidebar'
import { MobileHeader, MobileMenu, MobileNav } from '@/features/layout/mobile-chrome'
import { TaskKeysProvider } from '@/features/tasks/task-keys-provider'
import { useMessages } from '@/i18n/locale'

export function RootLayout(): ReactElement {
  const m = useMessages()
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = useCallback(() => {
    setMenuOpen(true)
  }, [])
  return (
    <div className="bg-background text-foreground flex min-h-svh">
      <aside aria-label={m.nav.sidebar} className="bg-sidebar sticky top-0 hidden h-svh w-64 shrink-0 border-r lg:flex">
        <AppSidebar />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <MobileHeader onOpenMenu={openMenu} />
        <TaskKeysProvider>
          <Outlet />
        </TaskKeysProvider>
      </div>
      <MobileNav onOpenProjects={openMenu} />
      <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} />
    </div>
  )
}
