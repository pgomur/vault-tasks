import { HistoryExtension } from '@lexical/history'
import { $isListNode, ListNode } from '@lexical/list'
import { useLexicalComposerContext } from '@lexical/react/LexicalComposerContext'
import { useExtensionSignalValue } from '@lexical/react/useExtensionSignalValue'
import { $isHeadingNode } from '@lexical/rich-text'
import { $getNearestNodeOfType } from '@lexical/utils'
import { $getSelection, $isRangeSelection } from 'lexical'
import { useEffect, useState } from 'react'

export type BlockType = 'paragraph' | 'h1' | 'h2' | 'h3' | 'bullet' | 'number'

export interface ToolbarState {
  bold: boolean
  italic: boolean
  block: BlockType
  canUndo: boolean
  canRedo: boolean
}

type Formats = Pick<ToolbarState, 'bold' | 'italic' | 'block'>

const NO_FORMATS: Formats = { bold: false, italic: false, block: 'paragraph' }

function $readBlock(): BlockType {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) {
    return 'paragraph'
  }
  const anchor = selection.anchor.getNode()
  const list = $getNearestNodeOfType(anchor, ListNode)
  const listType = $isListNode(list) ? list.getListType() : null
  if (listType === 'bullet' || listType === 'number') {
    return listType
  }
  const block = anchor.getTopLevelElement()
  const tag = $isHeadingNode(block) ? block.getTag() : null
  return tag === 'h1' || tag === 'h2' || tag === 'h3' ? tag : 'paragraph'
}

function $readFormats(): Formats {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) {
    return NO_FORMATS
  }
  return { bold: selection.hasFormat('bold'), italic: selection.hasFormat('italic'), block: $readBlock() }
}

export function useToolbarState(): ToolbarState {
  const [editor] = useLexicalComposerContext()
  const [formats, setFormats] = useState(NO_FORMATS)
  const canUndo = useExtensionSignalValue(HistoryExtension, 'canUndo')
  const canRedo = useExtensionSignalValue(HistoryExtension, 'canRedo')
  useEffect(
    () =>
      editor.registerUpdateListener(({ editorState }) => {
        setFormats(editorState.read($readFormats))
      }),
    [editor],
  )
  return { ...formats, canUndo, canRedo }
}
