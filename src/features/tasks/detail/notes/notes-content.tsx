import { ContentEditable } from '@lexical/react/LexicalContentEditable'
import { type ReactElement, useMemo } from 'react'
import { cn } from '@/lib/utils'

interface NotesContentProps {
  labelId: string
  placeholder: string
  tall: boolean
}

export function NotesContent({ labelId, placeholder, tall }: NotesContentProps): ReactElement {
  const hint = useMemo(
    () => <div className="text-muted-foreground pointer-events-none absolute top-2 left-3 text-sm">{placeholder}</div>,
    [placeholder],
  )
  return (
    <div className="relative">
      <ContentEditable
        ariaLabelledBy={labelId}
        aria-placeholder={placeholder}
        placeholder={hint}
        className={cn('min-h-16 px-3 py-2 text-sm break-words outline-none', tall && 'min-h-72')}
      />
    </div>
  )
}
