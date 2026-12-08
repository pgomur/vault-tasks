import { Outlet } from '@tanstack/react-router'
import type { ReactElement } from 'react'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from '@/features/layout/sidebar/app-sidebar'
import { MobileHeader } from '@/features/layout/mobile-chrome'
import { useSidebarOpen } from '@/features/layout/use-sidebar-open'
import { TaskKeysProvider } from '@/features/tasks/keys/task-keys-provider'
import { UpdateBanner } from '@/features/layout/update-banner'

export function RootLayout(): ReactElement {
  const [open, setOpen] = useSidebarOpen()
  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <AppSidebar />
      <SidebarInset className="min-w-0">
        <MobileHeader />
        <TaskKeysProvider>
          <Outlet />
        </TaskKeysProvider>
      </SidebarInset>
      <UpdateBanner />
    </SidebarProvider>
  )
}
