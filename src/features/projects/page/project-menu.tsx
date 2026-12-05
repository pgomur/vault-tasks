import { Archive, ArchiveRestore, ArrowDown, ArrowUp, Ellipsis, Pencil, Trash2 } from 'lucide-react'
import type { ReactElement } from 'react'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import type { Project } from '@/db/types'
import { useMessages } from '@/i18n/locale'
import type { ProjectActions } from './use-project-actions'

export function ProjectMenu({ project, actions }: { project: Project; actions: ProjectActions }): ReactElement {
  const m = useMessages()
  const archived = project.archivedAt !== null
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="size-8 shrink-0"
          aria-label={m.projects.actionsFor(project.name)}
        >
          <Ellipsis aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onSelect={actions.edit}>
          <Pencil aria-hidden="true" />
          {m.projects.edit}
        </DropdownMenuItem>
        {archived ? null : (
          <>
            <DropdownMenuItem onSelect={actions.moveUp} disabled={actions.moveUp === undefined}>
              <ArrowUp aria-hidden="true" />
              {m.projects.moveUp}
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={actions.moveDown} disabled={actions.moveDown === undefined}>
              <ArrowDown aria-hidden="true" />
              {m.projects.moveDown}
            </DropdownMenuItem>
          </>
        )}
        <DropdownMenuItem onSelect={actions.toggleArchive}>
          {archived ? <ArchiveRestore aria-hidden="true" /> : <Archive aria-hidden="true" />}
          {archived ? m.projects.unarchive : m.projects.archive}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={actions.remove} variant="destructive">
          <Trash2 aria-hidden="true" />
          {m.projects.remove}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
