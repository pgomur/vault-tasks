import type { ReactElement } from 'react'
import { Sidebar, SidebarContent, SidebarHeader } from '@/components/ui/sidebar'
import { useMessages } from '@/i18n/locale'
import { Brand } from './brand'
import { SidebarBottom } from './sidebar-bottom'
import { SidebarNav } from './sidebar-nav'
import { SidebarProjects } from './sidebar-projects'
import { SidebarTags } from './sidebar-tags'
import { SidebarToggle } from './sidebar-toggle'
import { useSidebarData } from './use-sidebar-data'

export function AppSidebar(): ReactElement {
  const m = useMessages()
  const { projects, counts } = useSidebarData()
  return (
    <Sidebar collapsible="icon" mobileTitle={m.nav.menu} mobileDescription={m.nav.sidebar}>
      <SidebarHeader className="flex-row items-center justify-between gap-2 px-3 pt-5 pb-3 group-data-[collapsible=icon]:flex-col group-data-[collapsible=icon]:px-2">
        <Brand />
        <SidebarToggle />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav />
        <SidebarProjects projects={projects} />
        <SidebarTags tags={counts.tags} />
      </SidebarContent>
      <SidebarBottom />
    </Sidebar>
  )
}
