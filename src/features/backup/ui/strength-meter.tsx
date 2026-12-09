import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { cn } from '@/lib/utils'

const BARS = [1, 2, 3, 4] as const

function barClass(score: number): string {
  if (score >= 4) {
    return 'bg-emerald-500'
  }
  if (score === 3) {
    return 'bg-green-500'
  }
  return score === 2 ? 'bg-amber-500' : 'bg-destructive'
}

export function StrengthMeter({ score }: { score: number | null }): ReactElement {
  const m = useMessages()
  const label = score === null ? '' : m.vault.strengthLabel(m.vault.strength[score] ?? '')
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-1" aria-hidden="true">
        {BARS.map((bar) => (
          <span
            key={bar}
            className={cn('h-1 flex-1 rounded-full', score !== null && score >= bar ? barClass(score) : 'bg-muted')}
          />
        ))}
      </div>
      <span className="text-muted-foreground min-w-28 text-right text-xs" aria-live="polite">
        {label}
      </span>
    </div>
  )
}
