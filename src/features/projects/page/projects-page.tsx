import { Plus } from 'lucide-react'
import { type ReactElement, Suspense, useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import type { Project } from '@/db/types'
import { LazyProjectDialog } from '@/features/projects/lazy-project-dialog'
import { useProjects } from '@/features/tasks/store/use-data'
import { useDocumentTitle } from '@/hooks/use-document-title'
import { useMessages } from '@/i18n/locale'
import { ProjectList } from './project-list'
import { useProjectStats } from './use-project-stats'

const NONE: Project[] = []

export function ProjectsPage(): ReactElement {
  const m = useMessages()
  const projects = useProjects() ?? NONE
  const statsOf = useProjectStats()
  useDocumentTitle(m.projects.title)
  const [creating, setCreating] = useState(false)
  const create = useCallback(() => {
    setCreating(true)
  }, [])
  const active = useMemo(() => projects.filter((project) => project.archivedAt === null), [projects])
  const archived = useMemo(() => projects.filter((project) => project.archivedAt !== null), [projects])
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 pt-2 pb-28 lg:px-10 lg:py-8">
      <header className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold tracking-tight lg:text-[26px]">{m.projects.title}</h1>
        <Button onClick={create}>
          <Plus aria-hidden="true" />
          {m.nav.newProject}
        </Button>
      </header>
      {projects.length === 0 ? (
        <p className="text-muted-foreground rounded-lg border border-dashed px-4 py-10 text-center text-sm">
          {m.projects.empty}
        </p>
      ) : null}
      {active.length === 0 ? null : <ProjectList title={m.projects.active} projects={active} statsOf={statsOf} />}
      {archived.length === 0 ? null : (
        <ProjectList title={m.projects.archived} hint={m.projects.archivedHint} projects={archived} statsOf={statsOf} />
      )}
      {creating ? (
        <Suspense fallback={null}>
          <LazyProjectDialog open onOpenChange={setCreating} />
        </Suspense>
      ) : null}
    </div>
  )
}
