import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { Bold, Heading1, Heading2, Heading3, Italic, List, ListOrdered, Redo2, Undo2 } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Fragment, type MouseEvent, type ReactElement, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { useMessages } from '@/i18n/locale'
import { isDisabled, isPressed, runTool, type Tool } from './notes-commands'
import { type ToolbarState, useToolbarState } from './use-toolbar-state'

const GROUPS: ReadonlyArray<ReadonlyArray<{ tool: Tool; icon: LucideIcon }>> = [
  [
    { tool: 'undo', icon: Undo2 },
    { tool: 'redo', icon: Redo2 },
  ],
  [
    { tool: 'h1', icon: Heading1 },
    { tool: 'h2', icon: Heading2 },
    { tool: 'h3', icon: Heading3 },
  ],
  [
    { tool: 'bold', icon: Bold },
    { tool: 'italic', icon: Italic },
  ],
  [
    { tool: 'bullets', icon: List },
    { tool: 'numbers', icon: ListOrdered },
  ],
]

function keepFocus(event: MouseEvent): void {
  event.preventDefault()
}

function ToolButton({ tool, icon: Icon, state }: { tool: Tool; icon: LucideIcon; state: ToolbarState }): ReactElement {
  const m = useMessages()
  const [editor] = useLexicalComposerContext()
  const label = m.detail.notesFormat[tool]
  const onClick = useCallback(() => {
    runTool(editor, tool, state)
  }, [editor, tool, state])
  return (
    <Button
      type="button"
      variant="ghost"
      aria-label={label}
      aria-pressed={isPressed(tool, state)}
      title={label}
      disabled={isDisabled(tool, state)}
      onMouseDown={keepFocus}
      onClick={onClick}
      className="aria-pressed:bg-accent aria-pressed:text-accent-foreground size-6.5 rounded-md p-0 [&_svg:not([class*='size-'])]:size-4"
    >
      <Icon aria-hidden="true" />
    </Button>
  )
}

export function NotesToolbar(): ReactElement {
  const m = useMessages()
  const state = useToolbarState()
  return (
    <div role="toolbar" aria-label={m.detail.notesToolbar} className="flex flex-wrap items-center gap-0.5">
      {GROUPS.map((group, index) => (
        <Fragment key={group[0]?.tool ?? index}>
          {index === 0 ? null : <span aria-hidden="true" className="bg-border mx-0.5 h-4 w-px" />}
          {group.map(({ tool, icon }) => (
            <ToolButton key={tool} tool={tool} icon={icon} state={state} />
          ))}
        </Fragment>
      ))}
    </div>
  )
}
