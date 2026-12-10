import { INSERT_ORDERED_LIST_COMMAND, INSERT_UNORDERED_LIST_COMMAND, REMOVE_LIST_COMMAND } from '@lexical/list'
import { $createHeadingNode, type HeadingTagType } from '@lexical/rich-text'
import { $setBlocksType } from '@lexical/selection'
import {
  $createParagraphNode,
  $getSelection,
  $isRangeSelection,
  FORMAT_TEXT_COMMAND,
  type LexicalEditor,
  REDO_COMMAND,
  UNDO_COMMAND,
} from 'lexical'
import type { ToolbarState } from './use-toolbar-state'

export type Tool = 'undo' | 'redo' | 'h1' | 'h2' | 'h3' | 'bold' | 'italic' | 'bullets' | 'numbers'

const LIST_TYPE = { bullets: 'bullet', numbers: 'number' } as const

function setBlock(editor: LexicalEditor, tag: HeadingTagType, state: ToolbarState): void {
  editor.update(() => {
    const selection = $getSelection()
    if ($isRangeSelection(selection)) {
      $setBlocksType(selection, () => (state.block === tag ? $createParagraphNode() : $createHeadingNode(tag)))
    }
  })
}

export function runTool(editor: LexicalEditor, tool: Tool, state: ToolbarState): void {
  if (tool === 'undo' || tool === 'redo') {
    editor.dispatchCommand(tool === 'undo' ? UNDO_COMMAND : REDO_COMMAND)
  } else if (tool === 'h1' || tool === 'h2' || tool === 'h3') {
    setBlock(editor, tool, state)
  } else if (tool === 'bold' || tool === 'italic') {
    editor.dispatchCommand(FORMAT_TEXT_COMMAND, tool)
  } else if (state.block === LIST_TYPE[tool]) {
    editor.dispatchCommand(REMOVE_LIST_COMMAND)
  } else {
    editor.dispatchCommand(tool === 'bullets' ? INSERT_UNORDERED_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND)
  }
}

export function isPressed(tool: Tool, state: ToolbarState): boolean | undefined {
  if (tool === 'undo' || tool === 'redo') {
    return undefined
  }
  if (tool === 'bold' || tool === 'italic') {
    return state[tool]
  }
  return state.block === (tool === 'bullets' || tool === 'numbers' ? LIST_TYPE[tool] : tool)
}

export function isDisabled(tool: Tool, state: ToolbarState): boolean {
  return (tool === 'undo' && !state.canUndo) || (tool === 'redo' && !state.canRedo)
}
