import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { mergeRegister } from '@lexical/utils'
import { BLUR_COMMAND, COMMAND_PRIORITY_LOW, FOCUS_COMMAND } from 'lexical'
import { useEffect } from 'react'
import { $writeNotes } from './notes-markdown'

interface SaveOnBlurProps {
  onSave: (markdown: string) => void
  onFocusChange: (focused: boolean) => void
}

export function SaveOnBlurPlugin({ onSave, onFocusChange }: SaveOnBlurProps): null {
  const [editor] = useLexicalComposerContext()
  useEffect(
    () =>
      mergeRegister(
        editor.registerCommand(
          FOCUS_COMMAND,
          () => {
            onFocusChange(true)
            return false
          },
          COMMAND_PRIORITY_LOW,
        ),
        editor.registerCommand(
          BLUR_COMMAND,
          () => {
            onFocusChange(false)
            onSave(editor.getEditorState().read($writeNotes))
            return false
          },
          COMMAND_PRIORITY_LOW,
        ),
      ),
    [editor, onSave, onFocusChange],
  )
  return null
}
