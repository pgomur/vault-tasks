import { Folder, HardDrive, ListTodo, Paperclip, Trash2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { formatBytes } from '@/lib/format-bytes'
import { useExportSummary } from '../data/use-vault-totals'
import { useExportSize } from './use-export-size'

function SummaryRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }): ReactElement {
  return (
    <div className="flex items-center gap-2 py-1.5">
      <Icon aria-hidden="true" className="text-muted-foreground size-4 shrink-0" />
      <dt className="text-muted-foreground flex-1">{label}</dt>
      <dd className="font-medium tabular-nums">{value}</dd>
    </div>
  )
}

export function ExportSummaryCard(): ReactElement | null {
  const m = useMessages()
  const summary = useExportSummary()
  const measured = useExportSize(summary)
  if (summary === undefined) {
    return null
  }
  const size = (bytes: number): string => formatBytes(bytes, m.dates.locale)
  return (
    <section aria-label={m.vault.includedTitle} className="rounded-lg border px-3 py-2 text-sm">
      <h3 className="text-muted-foreground pb-1 text-xs font-medium tracking-wide uppercase">
        {m.vault.includedTitle}
      </h3>
      <dl className="divide-y">
        <SummaryRow
          icon={ListTodo}
          label={m.vault.rowTasks}
          value={m.vault.tasksValue(summary.tasks, summary.subtasks)}
        />
        <SummaryRow icon={Trash2} label={m.vault.rowTrash} value={String(summary.trashed)} />
        <SummaryRow
          icon={Folder}
          label={m.vault.rowProjects}
          value={m.vault.projectsValue(summary.projects, summary.archived)}
        />
        <SummaryRow
          icon={Paperclip}
          label={m.vault.rowFiles}
          value={m.vault.filesValue(summary.files, size(summary.fileBytes))}
        />
        <SummaryRow
          icon={HardDrive}
          label={m.vault.rowSize}
          value={measured === null ? m.vault.measuring : size(measured)}
        />
      </dl>
      <p className="text-muted-foreground pt-1 text-xs">{m.vault.includedNote}</p>
    </section>
  )
}
