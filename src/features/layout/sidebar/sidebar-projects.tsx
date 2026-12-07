import { Link, useMatchRoute } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { type ReactElement, Suspense, useCallback, useMemo, useState } from 'react'
import {
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { LazyProjectDialog } from '@/features/projects/lazy-project-dialog'
import { useMessages } from '@/i18n/locale'
import { GROUP_LABEL, NAV_ITEM } from './nav-styles'
import { useCloseOnNavigate } from './use-close-on-navigate'

interface SidebarProjectsProps {
  projects: Project[]
}

function ProjectItem({ project }: { project: Project }): ReactElement {
  const matchRoute = useMatchRoute()
  const onNavigate = useCloseOnNavigate()
  const params = useMemo(() => ({ projectId: project.id }), [project.id])
  const active = matchRoute({ to: '/project/$projectId', params }) !== false
  return (
    <SidebarMenuItem>
      <SidebarMenuButton asChild isActive={active} tooltip={project.name} className={NAV_ITEM}>
        <Link to="/project/$projectId" params={params} onClick={onNavigate}>
          <span className="flex size-[18px] shrink-0 items-center justify-center">
            <ProjectDot color={project.color} />
          </span>
          <span className="truncate">{project.name}</span>
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}

export function SidebarProjects({ projects }: SidebarProjectsProps): ReactElement {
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
        {active.length === 0 ? (
          <p className="text-muted-foreground px-2 py-1 text-[13px] group-data-[collapsible=icon]:hidden">
            {m.nav.noProjects}
          </p>
        ) : null}
        <SidebarMenu>
          {active.map((project) => (
            <ProjectItem key={project.id} project={project} />
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
      {open ? (
        <Suspense fallback={null}>
          <LazyProjectDialog open onOpenChange={setOpen} />
        </Suspense>
      ) : null}
    </SidebarGroup>
  )
}
