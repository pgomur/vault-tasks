import { Outlet } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/features/layout/sidebar/app-sidebar'
import { MobileHeader, MobileNav } from '@/features/layout/mobile-chrome'
import { TaskKeysProvider } from '@/features/tasks/keys/task-keys-provider'

export function RootLayout(): ReactElement {
  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <MobileHeader />
        <TaskKeysProvider>
          <Outlet />
        </TaskKeysProvider>
      </SidebarInset>
      <MobileNav />
    </SidebarProvider>
  )
}
