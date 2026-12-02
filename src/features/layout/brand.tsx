import type { ReactElement } from 'react'
import { LogoMark } from '@/components/logo-mark'
import { ThemeToggle } from './theme-toggle'

export function Brand(): ReactElement {
  return (
    <div className="flex items-center justify-between pl-2">
      <span className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
        <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-lg">
          <LogoMark className="size-8" />
        </span>
        Vault Task
      </span>
      <ThemeToggle className="hidden lg:inline-flex" />
    </div>
  )
}
