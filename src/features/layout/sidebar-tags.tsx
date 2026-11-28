import { Link } from '@tanstack/react-router'
import { type ReactElement, useMemo } from 'react'
import type { TagCount } from '@/features/tasks/task-aggregates'
import { useMessages } from '@/i18n/locale'
import { sectionTitleClass } from './nav-styles'

function TagLink({ tag, onNavigate }: { tag: string; onNavigate?: (() => void) | undefined }): ReactElement {
  const params = useMemo(() => ({ tag }), [tag])
  return (
    <Link
      to="/tag/$tag"
      params={params}
      onClick={onNavigate}
      className="text-muted-foreground hover:text-foreground data-[status=active]:bg-accent data-[status=active]:text-foreground rounded-full border px-2 py-0.5 text-xs"
    >
      #{tag}
    </Link>
  )
}

export function SidebarTags({
  tags,
  onNavigate,
}: {
  tags: TagCount[]
  onNavigate?: (() => void) | undefined
}): ReactElement | null {
  const m = useMessages()
  if (tags.length === 0) {
    return null
  }
  return (
    <section aria-labelledby="sidebar-tags" className="flex flex-col gap-1.5">
      <h2 id="sidebar-tags" className={sectionTitleClass}>
        {m.nav.tags}
      </h2>
      <div className="flex flex-wrap gap-1.5 px-2.5">
        {tags.map(({ tag }) => (
          <TagLink key={tag} tag={tag} onNavigate={onNavigate} />
        ))}
      </div>
    </section>
  )
}
