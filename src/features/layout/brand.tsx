import type { ReactElement } from 'react'
import { LogoMark } from '@/components/logo-mark'
import { ThemeToggle } from './theme-toggle'

export function Brand(): ReactElement {
  return (
    <div className="flex items-center justify-between pl-2">
      <span className="flex items-center gap-2.5 font-semibold tracking-[-0.01em]">
        <span className="bg-foreground text-background flex size-[26px] items-center justify-center rounded-[7px]">
          <LogoMark className="size-[18px]" />
        </span>
        Vault Task
      </span>
      <ThemeToggle />
    </div>
  )
}
