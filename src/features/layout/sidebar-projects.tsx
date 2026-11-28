import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { type ReactElement, Suspense, useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Project } from '@/db/types'
import { ProjectDot } from '@/features/projects/project-dot'
import { LazyNewProjectDialog } from '@/features/tasks/lazy-dialogs'
import { useMessages } from '@/i18n/locale'
import { navLinkClass, sectionTitleClass } from './nav-styles'

interface SidebarProjectsProps {
  projects: Project[]
  counts: ReadonlyMap<string, number>
  onNavigate?: (() => void) | undefined
}

function ProjectLink({
  project,
  count,
  onNavigate,
}: {
  project: Project
  count: number
  onNavigate?: (() => void) | undefined
}): ReactElement {
  const params = useMemo(() => ({ projectId: project.id }), [project.id])
  return (
    <Link to="/project/$projectId" params={params} onClick={onNavigate} className={navLinkClass}>
      <span className="flex size-4 items-center justify-center">
        <ProjectDot color={project.color} />
      </span>
      <span className="text-foreground truncate">{project.name}</span>
      {count === 0 ? null : <span className="ml-auto text-xs">{count}</span>}
    </Link>
  )
}

export function SidebarProjects({ projects, counts, onNavigate }: SidebarProjectsProps): ReactElement {
  const m = useMessages()
  const [open, setOpen] = useState(false)
  const openDialog = useCallback(() => {
    setOpen(true)
  }, [])
  return (
    <section aria-labelledby="sidebar-projects" className="flex flex-col gap-0.5">
      <div className="flex items-center justify-between pr-1">
        <h2 id="sidebar-projects" className={sectionTitleClass}>
          {m.nav.projects}
        </h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={openDialog}
          aria-label={m.nav.newProject}
          className="text-muted-foreground size-7"
        >
          <Plus aria-hidden="true" />
        </Button>
      </div>
      {projects.length === 0 ? <p className="text-muted-foreground px-2.5 py-1 text-xs">{m.nav.noProjects}</p> : null}
      {projects.map((project) => (
        <ProjectLink key={project.id} project={project} count={counts.get(project.id) ?? 0} onNavigate={onNavigate} />
      ))}
      {open ? (
        <Suspense fallback={null}>
          <LazyNewProjectDialog open onOpenChange={setOpen} />
        </Suspense>
      ) : null}
    </section>
  )
}
