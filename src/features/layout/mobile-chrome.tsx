import type { ReactElement } from 'react'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { useMessages } from '@/i18n/locale'

export function MobileHeader(): ReactElement {
  const m = useMessages()
  return (
    <header className="flex items-center px-2 pt-3 lg:hidden">
      <SidebarTrigger aria-label={m.nav.openMenu} className="size-11" />
    </header>
  )
}
