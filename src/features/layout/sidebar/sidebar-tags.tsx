import { Link, useMatchRoute } from '@tanstack/react-router'
import { type ReactElement, useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { SidebarGroup, SidebarGroupContent, SidebarGroupLabel } from '@/components/ui/sidebar'
import type { TagCount } from '@/features/tasks/store/task-aggregates'
import { useMessages } from '@/i18n/locale'
import { GROUP_LABEL } from './nav-styles'
import { useCloseOnNavigate } from './use-close-on-navigate'

function TagLink({ tag }: { tag: string }): ReactElement {
  const matchRoute = useMatchRoute()
  const onNavigate = useCloseOnNavigate()
  const params = useMemo(() => ({ tag }), [tag])
  const active = matchRoute({ to: '/tag/$tag', params }) !== false
  return (
    <Badge asChild variant={active ? 'secondary' : 'outline'} className="text-muted-foreground text-[13px] font-normal">
      <Link to="/tag/$tag" params={params} onClick={onNavigate}>
        #{tag}
      </Link>
    </Badge>
  )
}

export function SidebarTags({ tags }: { tags: TagCount[] }): ReactElement | null {
  const m = useMessages()
  if (tags.length === 0) {
    return null
  }
  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel asChild className={GROUP_LABEL}>
        <h2>{m.nav.tags}</h2>
      </SidebarGroupLabel>
      <SidebarGroupContent className="flex flex-wrap gap-1.5 px-2">
        {tags.map(({ tag }) => (
          <TagLink key={tag} tag={tag} />
        ))}
      </SidebarGroupContent>
    </SidebarGroup>
  )
}
