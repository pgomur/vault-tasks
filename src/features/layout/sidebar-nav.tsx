import { Link } from '@tanstack/react-router'
import { CalendarDays, CircleCheck, List, Sun } from 'lucide-react'
import type { ReactElement } from 'react'
import type { SidebarCounts } from '@/features/tasks/task-aggregates'
import { useMessages } from '@/i18n/locale'
import { EXACT, navLinkClass } from './nav-styles'

interface SidebarNavProps {
  counts: SidebarCounts
  onNavigate?: (() => void) | undefined
}

function Count({ value }: { value: number }): ReactElement | null {
  return value === 0 ? null : <span className="text-muted-foreground ml-auto text-xs font-normal">{value}</span>
}

export function SidebarNav({ counts, onNavigate }: SidebarNavProps): ReactElement {
  const m = useMessages()
  return (
    <nav aria-label={m.nav.views} className="flex flex-col gap-0.5">
      <Link to="/" activeOptions={EXACT} onClick={onNavigate} className={navLinkClass}>
        <Sun aria-hidden="true" />
        {m.nav.today}
        <Count value={counts.today} />
      </Link>
      <Link to="/upcoming" onClick={onNavigate} className={navLinkClass}>
        <CalendarDays aria-hidden="true" />
        {m.nav.upcoming}
        <Count value={counts.upcoming} />
      </Link>
      <Link to="/all" onClick={onNavigate} className={navLinkClass}>
        <List aria-hidden="true" />
        {m.nav.all}
        <Count value={counts.all} />
      </Link>
      <Link to="/completed" onClick={onNavigate} className={navLinkClass}>
        <CircleCheck aria-hidden="true" />
        {m.nav.completed}
      </Link>
    </nav>
  )
}
