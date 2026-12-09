import { describe, expect, it, vi } from 'vitest'
import { FRAME_LENGTH } from './constants'
import { frame, framedLength, padme, unframeStream } from './frame'

async function unframe(bytes: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
  return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(unframeStream())).arrayBuffer())
}

async function framedBytesOf(stream: ReadableStream<Uint8Array>): Promise<ArrayBuffer> {
  const chunks: Uint8Array[] = []
  await stream.pipeTo(
    new WritableStream({
      write(chunk) {
        chunks.push(chunk)
      },
    }),
  )
  return new Blob(chunks.map((chunk) => new Uint8Array(chunk))).arrayBuffer()
}

function framedBytes(blob: Blob): Promise<ArrayBuffer> {
  return framedBytesOf(frame(blob.stream(), blob.size))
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
    const framed = new Uint8Array(await framedBytes(new Blob([data])))
    expect(framed.length).toBe(framedLength(data.length))
    expect(await unframe(framed)).toEqual(data)
  })

  it('streams large padding in bounded chunks', async () => {
    const chunks: number[] = []
    const big = new Blob([new Uint8Array(4_194_305)])
    await frame(big.stream(), big.size).pipeTo(
      new WritableStream({
        write(chunk) {
          chunks.push(chunk.length)
        },
      }),
    )
    const padding = chunks.slice(2)
    expect(padding.length).toBeGreaterThan(1)
    expect(Math.max(...padding)).toBeLessThanOrEqual(65_536)
    expect(chunks.reduce((sum, size) => sum + size, 0)).toBe(framedLength(4_194_305))
  })

  it('rejects frames with junk in the padding, a wrong length or missing bytes', async () => {
    const framed = new Uint8Array(await framedBytes(new Blob([new Uint8Array(201).fill(9)])))
    expect(framed.length).toBeGreaterThan(FRAME_LENGTH + 201)
    const junk = framed.slice()
    junk.set([1], junk.length - 1)
    const longer = framed.slice()
    longer.set([0, 0, 0, 0, 0, 0, 1, 0], 0)
    const variants = [junk, longer, framed.slice(0, -1), framed.slice(0, FRAME_LENGTH - 1)]
    await Promise.all(variants.map((variant) => expect(unframe(variant)).rejects.toThrow('corrupt')))
  })
})

describe('cancelling a frame', () => {
  it('cancels the compressed source as well', async () => {
    const cancel = vi.fn<(reason: unknown) => void>()
    const source = new ReadableStream<Uint8Array<ArrayBuffer>>({
      pull(controller) {
        controller.enqueue(new Uint8Array(10))
      },
      cancel,
    })
    const reader = frame(source, 100).getReader()
    await reader.read()
    await reader.read()
    await reader.cancel('stop')
    expect(cancel).toHaveBeenCalledWith('stop')
  })
})

describe('declared size', () => {
  it('fails if the compressed data does not match the size it was framed with', async () => {
    const data = new Blob([new Uint8Array(50)])
    await expect(framedBytesOf(frame(data.stream(), 40))).rejects.toThrow('corrupt')
    await expect(framedBytesOf(frame(data.stream(), 60))).rejects.toThrow('corrupt')
  })
})
