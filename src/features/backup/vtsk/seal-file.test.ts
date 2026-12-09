import { describe, expect, it, vi } from 'vitest'
import { type SealDestination, sealToFile } from './seal-file'
import { concatBytes, randomBytes } from './bytes'
import { FAST_KDF, openWithPassword } from './test-helpers'

function memoryFile(flip = 0) {
  let stored: Uint8Array[] = []
  let writes = 0
  const destination: SealDestination = {
    createWritable: () => {
      const chunks: Uint8Array[] = []
      return Promise.resolve(
        new WritableStream<Uint8Array>({
          write(chunk) {
            writes += 1
            chunks.push(new Uint8Array(chunk))
          },
          close() {
            stored = chunks
          },
        }),
      )
    },
    getFile: async () => {
      const bytes = new Uint8Array(await new Blob(stored.map((chunk) => new Uint8Array(chunk))).arrayBuffer())
      bytes[bytes.length - 1] = (bytes.at(-1) ?? 0) ^ flip
      return new Blob([bytes])
    },
  }
  return { destination, contents: () => new Blob(stored.map((chunk) => new Uint8Array(chunk))), writes: () => writes }
}

describe('sealing straight into a file', () => {
  it('streams the backup into the file in pieces and verifies it there', async () => {
    const data = concatBytes(Array.from({ length: 5 }, () => randomBytes(60_000)))
    const file = memoryFile()
    const onWritten = vi.fn<() => void>()
    await sealToFile(file.destination, new Blob([data]), {
      password: 'pw',
      kdf: FAST_KDF,
      recoveryKey: null,
      onWritten,
    })
    expect(onWritten).toHaveBeenCalledOnce()
    expect(file.writes()).toBeGreaterThan(5)
    expect(await openWithPassword(file.contents(), 'pw')).toEqual(data)
  })

  it('empties the file if what was written does not read back correctly', async () => {
    const file = memoryFile(1)
    await expect(
      sealToFile(file.destination, new Blob(['tasks']), { password: 'pw', kdf: FAST_KDF, recoveryKey: null }),
    ).rejects.toThrow('corrupt')
    expect(file.contents().size).toBe(0)
  })
})
