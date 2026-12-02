import type { ReactElement } from 'react'
import { LogoMark } from '@/components/logo-mark'

export function Brand(): ReactElement {
  return (
    <span className="flex items-center gap-2.5 px-2 text-xl font-semibold tracking-tight">
      <span className="bg-sidebar-primary text-sidebar-primary-foreground flex size-8 items-center justify-center rounded-lg">
        <LogoMark className="size-8" />
      </span>
      Vault Task
    </span>
  )
}
