import { Link, useMatchRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { type ReactElement, Suspense, useCallback, useMemo, useState } from 'react'
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { LazyNewProjectDialog } from '@/features/tasks/lazy-dialogs'
import { useMessages } from '@/i18n/locale'
import { GROUP_LABEL, NAV_BADGE, NAV_ITEM } from './nav-styles'
import { useCloseOnNavigate } from './use-close-on-navigate'

interface SidebarProjectsProps {
  projects: Project[]
  counts: ReadonlyMap<string, number>
}

function ProjectItem({ project, count }: { project: Project; count: number }): ReactElement {
  const matchRoute = useMatchRoute()
  const onNavigate = useCloseOnNavigate()
  const params = useMemo(() => ({ projectId: project.id }), [project.id])
  const active = matchRoute({ to: '/project/$projectId', params }) !== false
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} className={NAV_ITEM}>
        <Link to="/project/$projectId" params={params} onClick={onNavigate}>
          <span className="flex size-[18px] items-center justify-center">
            <ProjectDot color={project.color} />
          </span>
          <span className="truncate">{project.name}</span>
        </Link>
      </SidebarMenuButton>
      {count === 0 ? null : <SidebarMenuBadge className={NAV_BADGE}>{count}</SidebarMenuBadge>}
    </SidebarMenuItem>
  )
}

export function SidebarProjects({ projects, counts }: SidebarProjectsProps): ReactElement {
  const m = useMessages()
  const [open, setOpen] = useState(false)
  const active = useMemo(() => projects.filter((project) => project.archivedAt === null), [projects])
  const openDialog = useCallback(() => {
    setOpen(true)
  }, [])
  return (
    <SidebarGroup>
      <SidebarGroupLabel asChild className={GROUP_LABEL}>
        <h2>{m.nav.projects}</h2>
      </SidebarGroupLabel>
      <SidebarGroupAction onClick={openDialog} aria-label={m.nav.newProject}>
        <Plus aria-hidden="true" />
      </SidebarGroupAction>
      <SidebarGroupContent>
        {active.length === 0 ? <p className="text-muted-foreground px-2 py-1 text-[13px]">{m.nav.noProjects}</p> : null}
        <SidebarMenu>
          {active.map((project) => (
            <ProjectItem key={project.id} project={project} count={counts.get(project.id) ?? 0} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
      {open ? (
        <Suspense fallback={null}>
          <LazyNewProjectDialog open onOpenChange={setOpen} />
        </Suspense>
      ) : null}
    </SidebarGroup>
  )
}
