import { Check } from 'lucide-react'
import type { ReactElement } from 'react'
import { ThemeToggle } from './theme-toggle'

export function Brand(): ReactElement {
  return (
    <div className="flex items-center justify-between pl-2">
      <span className="flex items-center gap-2.5 font-semibold">
        <span className="bg-foreground text-background flex size-[26px] items-center justify-center rounded-[7px]">
          <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
        </span>
        vault-tasks
      </span>
      <ThemeToggle />
    </div>
  )
}
