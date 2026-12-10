import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { mergeRegister } from '@lexical/utils'
import { $getSelection, $isRangeSelection, COMMAND_PRIORITY_HIGH, DROP_COMMAND, PASTE_COMMAND } from 'lexical'
import { useEffect } from 'react'

const LEXICAL_MIME = 'application/x-lexical-editor'

function plainText(data: DataTransfer | null): string | null {
  if (data === null || data.types.includes(LEXICAL_MIME)) {
    return null
  }
  return data.getData('text/plain')
}

function insertPlain(event: Event, data: DataTransfer | null): boolean {
  const text = plainText(data)
  const selection = $getSelection()
  if (text === null || !$isRangeSelection(selection)) {
    return false
  }
  event.preventDefault()
  selection.insertRawText(text)
  return true
}

export function PlainPastePlugin(): null {
  const [editor] = useLexicalComposerContext()
  useEffect(
    () =>
      mergeRegister(
        editor.registerCommand(
          PASTE_COMMAND,
          (event) => insertPlain(event, 'clipboardData' in event ? event.clipboardData : null),
          COMMAND_PRIORITY_HIGH,
        ),
        editor.registerCommand(DROP_COMMAND, (event) => insertPlain(event, event.dataTransfer), COMMAND_PRIORITY_HIGH),
      ),
    [editor],
  )
  return null
}
