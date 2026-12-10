import { LexicalExtensionComposer } from '@lexical/react/LexicalExtensionComposer'
import { MarkdownShortcutPlugin } from '@lexical/react/LexicalMarkdownShortcutPlugin'
import { type ReactElement, useState } from 'react'
import { cn } from '@/lib/utils'
import { NotesContent } from './notes-content'
import { useNotesExtension } from './notes-extension'
import { NOTE_TRANSFORMERS } from './notes-markdown'
import { NotesToolbar } from './notes-toolbar'
import { PlainPastePlugin } from './plain-paste-plugin'
import { SaveOnBlurPlugin } from './save-on-blur-plugin'

export interface NotesEditorProps {
  notes: string
  editable: boolean
  tall: boolean
  labelId: string
  placeholder: string
  onSave: (markdown: string) => void
}

export function NotesEditor({ notes, editable, tall, labelId, placeholder, onSave }: NotesEditorProps): ReactElement {
  const [focused, setFocused] = useState(false)
  const extension = useNotesExtension(notes, editable)
  return (
    <div
      className={cn(
        'rounded-md border shadow-xs transition-[color,box-shadow]',
        focused && 'border-ring ring-ring/50 ring-[3px]',
      )}
    >
      <LexicalExtensionComposer extension={extension} contentEditable={null}>
        {editable && focused ? (
          <div className="border-b px-1.5 py-1">
            <NotesToolbar />
          </div>
        ) : null}
        <NotesContent labelId={labelId} placeholder={placeholder} tall={tall} />
        <MarkdownShortcutPlugin transformers={NOTE_TRANSFORMERS} />
        <PlainPastePlugin />
        <SaveOnBlurPlugin onSave={onSave} onFocusChange={setFocused} />
      </LexicalExtensionComposer>
    </div>
  )
}
