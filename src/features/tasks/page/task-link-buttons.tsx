import { Link } from '@tanstack/react-router'
import { Check, Link2, Maximize2 } from 'lucide-react'
import { type ReactElement, useCallback, useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useTaskKey } from '@/features/tasks/keys/task-keys-context'
import { useMessages } from '@/i18n/locale'
import { taskUrl } from './task-link'

const COPIED_MS = 2000

async function copyText(text: string, onCopied: () => void): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    return
  }
  onCopied()
}

export function CopyTaskLinkButton({ id }: { id: string }): ReactElement {
  const m = useMessages()
  const key = useTaskKey(id)
  const [copied, setCopied] = useState(false)
  const markCopied = useCallback(() => {
    setCopied(true)
    window.setTimeout(() => {
      setCopied(false)
    }, COPIED_MS)
  }, [])
  const copy = useCallback(() => {
    void copyText(taskUrl(key), markCopied)
  }, [key, markCopied])
  const label = copied ? m.taskPage.copied : m.taskPage.copyLink
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={copy}
      aria-label={label}
      title={label}
      className="text-muted-foreground"
    >
      {copied ? <Check aria-hidden="true" /> : <Link2 aria-hidden="true" />}
    </Button>
  )
}

export function OpenTaskPageButton({ id }: { id: string }): ReactElement {
  const m = useMessages()
  const key = useTaskKey(id)
  const params = useMemo(() => ({ key }), [key])
  return (
    <Button variant="ghost" size="icon" asChild className="text-muted-foreground">
      <Link to="/tasks/$key" params={params} aria-label={m.taskPage.openFull} title={m.taskPage.openFull}>
        <Maximize2 aria-hidden="true" />
      </Link>
    </Button>
  )
}
