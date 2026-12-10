import { HistoryExtension } from '@lexical/history'
import { ListExtension } from '@lexical/list'
import { RichTextExtension } from '@lexical/rich-text'
import { type AnyLexicalExtension, defineExtension } from 'lexical'
import { useMemo, useState } from 'react'
import { $readNotes, NOTE_NODES } from './notes-markdown'
import { NOTES_THEME } from './notes-theme'

export function useNotesExtension(notes: string, editable: boolean): AnyLexicalExtension {
  const [initial] = useState(notes)
  return useMemo(
    () =>
      defineExtension({
        name: '[root]',
        namespace: 'vault-tasks-notes',
        nodes: NOTE_NODES,
        theme: NOTES_THEME,
        editable,
        $initialEditorState: () => {
          $readNotes(initial)
        },
        dependencies: [RichTextExtension, HistoryExtension, ListExtension],
        onError: (error) => {
          throw error
        },
      }),
    [editable, initial],
  )
}
