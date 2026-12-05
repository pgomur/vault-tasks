import type { ReactElement } from 'react'
import { SidebarFooter } from '@/components/ui/sidebar'
import { BackupCard } from './backup-card'
import { SidebarSettings } from './sidebar-settings'

export function SidebarBottom(): ReactElement {
  return (
    <SidebarFooter className="px-3 pb-4">
      <BackupCard />
      <SidebarSettings />
    </SidebarFooter>
  )
}
