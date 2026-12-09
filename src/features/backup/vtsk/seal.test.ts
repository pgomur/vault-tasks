import { describe, expect, it } from 'vitest'
import { randomBytes, utf8 } from './bytes'
import { CHUNK_SIZE } from './constants'
import { readHeader } from './header'
import { fileBytes, flipByte, openWithPassword, pattern, sealFast } from './test-helpers'
import { verifySealed } from './verify'

const SEALED_CHUNK = CHUNK_SIZE + 16

async function sealedBytes(): Promise<Uint8Array<ArrayBuffer>> {
  return fileBytes((await sealFast(new Blob([randomBytes(CHUNK_SIZE * 3)]), 'pw')).file)
}

describe('vtsk sealing', () => {
  it.each([0, 1, CHUNK_SIZE, CHUNK_SIZE + 1, 3 * CHUNK_SIZE + 123])('round-trips %i bytes', async (size) => {
    const plain = pattern(size)
    const { file } = await sealFast(new Blob([plain]), 'correct horse')
    expect(await openWithPassword(file, 'correct horse')).toEqual(plain)
  })

  it('round-trips incompressible data across many chunks', async () => {
    const plain = randomBytes(5 * CHUNK_SIZE + 7)
    const { file } = await sealFast(new Blob([plain]), 'pw')
    expect(await openWithPassword(file, 'pw')).toEqual(plain)
  })

  it('normalises the password to NFC', async () => {
    const { file } = await sealFast(new Blob(['x']), 'café')
    expect(await openWithPassword(file, 'café')).toEqual(utf8('x'))
  })

  it('rejects a wrong password', async () => {
    const { file } = await sealFast(new Blob(['secret']), 'right')
    await expect(openWithPassword(file, 'wrong')).rejects.toThrow('wrong-secret')
  })

  it('verifies a freshly sealed file and catches a corrupted copy', async () => {
    const sealed = await sealFast(new Blob([randomBytes(CHUNK_SIZE * 2)]), 'pw')
    await expect(verifySealed(sealed.file, sealed.check)).resolves.toBeUndefined()
    const bytes = await fileBytes(sealed.file)
    flipByte(bytes, -40)
    await expect(verifySealed(new Blob([bytes]), sealed.check)).rejects.toThrow('corrupt')
  })

  it('is not deterministic', async () => {
    const a = await fileBytes((await sealFast(new Blob(['same']), 'pw')).file)
    const b = await fileBytes((await sealFast(new Blob(['same']), 'pw')).file)
    expect(a).not.toEqual(b)
  })
})

describe('vtsk tampering', () => {
  it('detects a flipped body byte', async () => {
    const bytes = await sealedBytes()
    flipByte(bytes, -CHUNK_SIZE)
    await expect(openWithPassword(new Blob([bytes]), 'pw')).rejects.toThrow('corrupt')
  })

  it('detects a modified header', async () => {
    const bytes = await sealedBytes()
    const at = new TextDecoder().decode(bytes.slice(0, 400)).indexOf('"chunk":65536')
    bytes.set(utf8('7'), at + 12)
    await expect(openWithPassword(new Blob([bytes]), 'pw')).rejects.toThrow('corrupt')
  })

  it('detects truncation at a chunk boundary, a cut chunk, an empty body and appended data', async () => {
    const bytes = await sealedBytes()
    const { bodyOffset } = await readHeader(new Blob([bytes]))
    const variants = [
      bytes.slice(0, bodyOffset + 2 * SEALED_CHUNK),
      bytes.slice(0, -1),
      bytes.slice(0, bodyOffset),
      new Uint8Array([...bytes, ...new Uint8Array(32)]),
    ]
    await Promise.all(
      variants.map((variant) => expect(openWithPassword(new Blob([variant]), 'pw')).rejects.toThrow('corrupt')),
    )
  })

  it('rejects files that are not vtsk or come from a newer version', async () => {
    await expect(openWithPassword(new Blob(['hello world, not a vault']), 'pw')).rejects.toThrow('not-vtsk')
    const bytes = await sealedBytes()
    bytes[4] = 3
    await expect(openWithPassword(new Blob([bytes]), 'pw')).rejects.toThrow('unsupported')
  })
})
