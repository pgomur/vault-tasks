import { ChevronRight } from 'lucide-react'
import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import type { ImportPreview } from '../data/preview'

const LIMIT = 50

interface ChangeItem {
  id: string
  label: string
  detail: string
}

interface ChangeSection {
  key: string
  title: string
  items: ChangeItem[]
}

type VaultMessages = ReturnType<typeof useMessages>['vault']

function item(id: string, label: string, detail = ''): ChangeItem {
  return { id, label, detail }
}

function sections(preview: ImportPreview, vault: VaultMessages): ChangeSection[] {
  const fields = (list: ReadonlyArray<keyof VaultMessages['fieldNames']>): string =>
    list.map((field) => vault.fieldNames[field]).join(', ')
  const { tasks, projects, files } = preview
  const all: ChangeSection[] = [
    { key: 'ta', title: vault.changes.tasksAdded, items: tasks.added.map((task) => item(task.id, task.title)) },
    {
      key: 'tu',
      title: vault.changes.tasksUpdated,
      items: tasks.updated.map((change) => item(change.record.id, change.record.title, fields(change.fields))),
    },
    { key: 'tr', title: vault.changes.tasksRemoved, items: tasks.removed.map((task) => item(task.id, task.title)) },
    {
      key: 'pa',
      title: vault.changes.projectsAdded,
      items: projects.added.map((project) => item(project.id, project.name)),
    },
    {
      key: 'pu',
      title: vault.changes.projectsUpdated,
      items: projects.updated.map((change) => item(change.record.id, change.record.name, fields(change.fields))),
    },
    {
      key: 'pr',
      title: vault.changes.projectsRemoved,
      items: projects.removed.map((project) => item(project.id, project.name)),
    },
    { key: 'fa', title: vault.changes.filesAdded, items: files.added.map((file) => item(file.id, file.name)) },
    { key: 'fr', title: vault.changes.filesRemoved, items: files.removed.map((file) => item(file.id, file.name)) },
  ]
  return all.filter((section) => section.items.length > 0)
}

function Section({ section }: { section: ChangeSection }): ReactElement {
  const m = useMessages()
  const hidden = section.items.length - LIMIT
  return (
    <details className="group rounded-md border">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm select-none">
        <ChevronRight
          aria-hidden="true"
          className="text-muted-foreground size-4 transition-transform group-open:rotate-90"
        />
        <span className="flex-1">{section.title}</span>
        <span className="text-muted-foreground tabular-nums">{section.items.length}</span>
      </summary>
      <ul className="flex max-h-44 flex-col gap-1 overflow-y-auto border-t px-3 py-2 text-sm">
        {section.items
          .toSorted((a, b) => a.label.localeCompare(b.label))
          .slice(0, LIMIT)
          .map((change) => (
            <li key={change.id} className="flex min-w-0 items-baseline gap-2">
              <span className="truncate">{change.label}</span>
              {change.detail === '' ? null : (
                <span className="text-muted-foreground shrink-0 text-xs">{change.detail}</span>
              )}
            </li>
          ))}
        {hidden > 0 ? <li className="text-muted-foreground text-xs">{m.vault.more(hidden)}</li> : null}
      </ul>
    </details>
  )
}

export function ReviewChanges({ preview }: { preview: ImportPreview }): ReactElement {
  const m = useMessages()
  const list = sections(preview, m.vault)
  if (list.length === 0) {
    return <p className="text-muted-foreground text-sm">{m.vault.noChanges}</p>
  }
  return (
    <div className="flex flex-col gap-2">
      {list.map((section) => (
        <Section key={section.key} section={section} />
      ))}
    </div>
  )
}
