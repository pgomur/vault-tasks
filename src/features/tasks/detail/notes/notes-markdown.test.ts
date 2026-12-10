import { createHeadlessEditor } from '@lexical/headless'
import { describe, expect, it } from 'vitest'
import { $readNotes, $writeNotes, NOTE_NODES } from './notes-markdown'

function roundTrip(markdown: string): string {
  const editor = createHeadlessEditor({
    nodes: NOTE_NODES,
    onError: (error) => {
      throw error
    },
  })
  editor.update(
    () => {
      $readNotes(markdown)
    },
    { discrete: true },
  )
  return editor.getEditorState().read(() => $writeNotes())
}

describe('notes stored as Markdown', () => {
  it('keeps plain notes written before formatting existed exactly as they were', () => {
    expect(roundTrip('Call Ana\nthen the plumber\n\nBring the keys')).toBe(
      'Call Ana\nthen the plumber\n\nBring the keys',
    )
  })

  it('keeps the three heading sizes', () => {
    const notes = '# Plan\n## Week 1\n### Monday\nWater the plants'
    expect(roundTrip(notes)).toBe(notes)
  })

  it('keeps bold, italic and both kinds of lists', () => {
    const notes = '**Seeds** and *soil*\n- Tomatoes\n- Basil\n1. Dig\n2. Plant'
    expect(roundTrip(notes)).toBe(notes)
  })
})
