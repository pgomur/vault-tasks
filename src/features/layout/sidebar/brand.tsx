import type { ReactElement } from 'react'
import { LogoMark } from '@/components/logo-mark'

export function Brand(): ReactElement {
  return (
    <span className="flex min-w-0 items-center gap-2.5 overflow-hidden px-2 text-xl font-semibold tracking-tight whitespace-nowrap group-data-[collapsible=icon]:px-0">
      <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg">
        <LogoMark className="size-8" />
      </span>
      <span className="truncate group-data-[collapsible=icon]:hidden">Vault Task</span>
    </span>
  )
}
