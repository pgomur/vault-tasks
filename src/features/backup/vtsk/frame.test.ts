import { describe, expect, it } from 'vitest'
import { FRAME_LENGTH } from './constants'
import { frame, framedLength, padme, unframeStream } from './frame'

async function unframe(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(unframeStream())).arrayBuffer())
}

describe('padding', () => {
  it('rounds sizes up with at most 12% overhead and never shrinks them', () => {
    const sizes = [0, 1, 2, 9, 100, 1000, 65_537, 1_000_000, 123_456_789]
    for (const size of sizes) {
      expect(padme(size)).toBeGreaterThanOrEqual(size)
      expect(padme(size)).toBeLessThanOrEqual(Math.max(size * 1.12, size + 1))
    }
    expect(new Set([1_000_001, 1_000_500, 1_002_000].map((size) => padme(size))).size).toBe(1)
  })

  it('round-trips the framed data and hides its exact length', async () => {
    const data = new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
    const framed = new Uint8Array(await frame(new Blob([data])).arrayBuffer())
    expect(framed.length).toBe(framedLength(data.length))
    expect(await unframe(framed)).toEqual(data)
  })

  it('rejects frames with junk in the padding, a wrong length or missing bytes', async () => {
    const framed = new Uint8Array(await frame(new Blob([new Uint8Array(201).fill(9)])).arrayBuffer())
    expect(framed.length).toBeGreaterThan(FRAME_LENGTH + 201)
    const junk = framed.slice()
    junk.set([1], junk.length - 1)
    const longer = framed.slice()
    longer.set([0, 0, 0, 0, 0, 0, 1, 0], 0)
    const variants = [junk, longer, framed.slice(0, -1), framed.slice(0, FRAME_LENGTH - 1)]
    await Promise.all(variants.map((variant) => expect(unframe(variant)).rejects.toThrow('corrupt')))
  })
})
