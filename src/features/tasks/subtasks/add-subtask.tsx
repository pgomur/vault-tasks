import { Plus } from 'lucide-react'
import { type ReactElement, useCallback } from 'react'
import { Input } from '@/components/ui/input'
import { TASK_TITLE_MAX } from '@/db/limits'
import { addSubtask } from '@/db/subtasks'
import { useEnterDraft } from '@/hooks/use-enter-draft'
import { useMessages } from '@/i18n/locale'

export function AddSubtask({ parentId }: { parentId: string }): ReactElement {
  const m = useMessages()
  const add = useCallback(
    (draft: string) => {
      void addSubtask(parentId, draft)
    },
    [parentId],
  )
  const { draft, onChange, onKeyDown } = useEnterDraft(add)
  return (
    <div className="text-muted-foreground flex items-center gap-2">
      <Plus aria-hidden="true" className="ml-1 size-4 shrink-0" />
      <Input
        value={draft}
        onChange={onChange}
        onKeyDown={onKeyDown}
        maxLength={TASK_TITLE_MAX}
        placeholder={m.detail.addSubtask}
        aria-label={m.detail.addSubtask}
        className="h-8 border-transparent bg-transparent px-1.5 shadow-none dark:bg-transparent"
      />
    </div>
  )
}
