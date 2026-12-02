import type { ReactElement } from 'react'
import { Sidebar, SidebarContent, SidebarHeader } from '@/components/ui/sidebar'
import { useMessages } from '@/i18n/locale'
import { Brand } from './brand'
import { SearchBox } from './search-box'
import { SidebarBottom } from './sidebar-bottom'
import { SidebarNav } from './sidebar-nav'
import { SidebarProjects } from './sidebar-projects'
import { SidebarTags } from './sidebar-tags'
import { useSidebarData } from './use-sidebar-data'

export function AppSidebar(): ReactElement {
  const m = useMessages()
  const { projects, counts } = useSidebarData()
  return (
    <Sidebar mobileTitle={m.nav.menu} mobileDescription={m.nav.sidebar}>
      <SidebarHeader className="gap-3 px-3 pt-4">
        <Brand />
        <SearchBox />
      </SidebarHeader>
      <SidebarContent>
        <SidebarNav counts={counts} />
        <SidebarProjects projects={projects} counts={counts.byProject} />
        <SidebarTags tags={counts.tags} />
      </SidebarContent>
      <SidebarBottom taskCount={counts.alive} />
    </Sidebar>
  )
}
