import { CircleAlert, CircleCheck, LoaderCircle } from 'lucide-react'
import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import type { FlowStep } from './flow-types'

export function WorkingStep({ step }: { step: FlowStep }): ReactElement {
  const m = useMessages()
  return (
    <output className="flex items-center gap-3 py-6" aria-live="polite">
      <LoaderCircle aria-hidden="true" className="text-muted-foreground size-5 animate-spin" />
      <span className="text-sm">{m.vault.steps[step]}</span>
    </output>
  )
}

interface ResultStepProps {
  ok: boolean
  title: string
  body: string
}

function ResultText({ title, body }: Omit<ResultStepProps, 'ok'>): ReactElement {
  return (
    <span className="flex flex-col gap-1">
      <span className="font-medium">{title}</span>
      <span className="text-muted-foreground text-sm">{body}</span>
    </span>
  )
}

export function ResultStep({ ok, title, body }: ResultStepProps): ReactElement {
  if (ok) {
    return (
      <output className="flex items-start gap-3 py-2">
        <CircleCheck aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-emerald-600" />
        <ResultText title={title} body={body} />
      </output>
    )
  }
  return (
    <div className="flex items-start gap-3 py-2" role="alert">
      <CircleAlert aria-hidden="true" className="text-destructive mt-0.5 size-5 shrink-0" />
      <ResultText title={title} body={body} />
    </div>
  )
}
