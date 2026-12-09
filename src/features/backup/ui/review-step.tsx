import { type ReactElement, useCallback, useId } from 'react'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useMessages } from '@/i18n/locale'
import { formatFullDate } from '@/lib/dates'
import type { ImportMode } from '../data/apply'
import type { BackupReview } from './import-run'
import { ReviewChanges } from './review-changes'

interface ReviewStepProps {
  review: BackupReview
  mode: ImportMode
  onModeChange: (mode: ImportMode) => void
}

function otherChanges({ previews: { plan } }: BackupReview): number {
  return (
    plan.updated.tasks + plan.updated.projects + plan.updated.attachments + plan.added.projects + plan.added.attachments
  )
}

function ModeOption({ value, title, hint }: { value: ImportMode; title: string; hint: string }): ReactElement {
  const id = useId()
  return (
    <div className="flex items-start gap-3 rounded-lg border p-3">
      <RadioGroupItem value={value} id={id} className="mt-0.5" />
      <Label htmlFor={id} className="flex flex-col items-start gap-1 font-normal">
        <span className="font-medium">{title}</span>
        <span className="text-muted-foreground text-sm">{hint}</span>
      </Label>
    </div>
  )
}

export function ReviewStep({ review, mode, onModeChange }: ReviewStepProps): ReactElement {
  const m = useMessages()
  const change = useCallback(
    (value: string) => {
      onModeChange(value === 'replace' ? 'replace' : 'merge')
    },
    [onModeChange],
  )
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm">
        {m.vault.backupFrom(formatFullDate(review.parsed.manifest.exportedAt, m.dates.locale))}.{' '}
        {m.vault.contains(review.backup)}
      </p>
      <RadioGroup value={mode} onValueChange={change} aria-label={m.vault.importTitle} className="gap-2">
        <ModeOption
          value="merge"
          title={m.vault.merge}
          hint={m.vault.mergeHint(review.previews.plan.added.tasks, otherChanges(review))}
        />
        <ModeOption value="replace" title={m.vault.replace} hint={m.vault.replaceHint(review.local)} />
      </RadioGroup>
      <ReviewChanges preview={review.previews[mode]} />
      <p className="text-muted-foreground text-xs">{m.vault.undoNote}</p>
    </div>
  )
}
