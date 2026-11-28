import { Link } from '@tanstack/react-router'
import { Settings } from 'lucide-react'
import type { ReactElement } from 'react'
import { useMessages } from '@/i18n/locale'
import { BackupCard } from './backup-card'
import { navLinkClass } from './nav-styles'

export function SidebarFooter({
  taskCount,
  onNavigate,
}: {
  taskCount: number
  onNavigate?: (() => void) | undefined
}): ReactElement {
  const m = useMessages()
  return (
    <div className="mt-auto flex flex-col gap-2">
      <BackupCard taskCount={taskCount} onNavigate={onNavigate} />
      <Link to="/settings" onClick={onNavigate} className={navLinkClass}>
        <Settings aria-hidden="true" />
        {m.nav.settings}
      </Link>
    </div>
  )
}
