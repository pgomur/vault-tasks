import type { ReactElement } from 'react'
import { Brand } from './brand'
import { SearchBox } from './search-box'
import { SidebarFooter } from './sidebar-footer'
import { SidebarNav } from './sidebar-nav'
import { SidebarProjects } from './sidebar-projects'
import { SidebarTags } from './sidebar-tags'
import { useSidebarData } from './use-sidebar-data'

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }): ReactElement {
  const { projects, counts } = useSidebarData()
  return (
    <div className="flex h-full w-full flex-col gap-5 overflow-y-auto px-3 py-4">
      <Brand />
      <SearchBox onNavigate={onNavigate} />
      <SidebarNav counts={counts} onNavigate={onNavigate} />
      <SidebarProjects projects={projects} counts={counts.byProject} onNavigate={onNavigate} />
      <SidebarTags tags={counts.tags} onNavigate={onNavigate} />
      <SidebarFooter taskCount={counts.alive} onNavigate={onNavigate} />
    </div>
  )
}
