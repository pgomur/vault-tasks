import { describe, expect, it } from 'vitest'
import { compressedLength } from '../data/export-size'
import { randomBytes } from './bytes'
import { CHUNK_SIZE } from './constants'
import { createRecoverySeed } from './recovery-v2'
import { headerLength, sealedSize } from './sealed-size'
import { FAST_KDF, pattern, sealFast } from './test-helpers'

describe('sealed size estimate', () => {
  it.each([0, 10, CHUNK_SIZE * 2, CHUNK_SIZE * 3 + 5])(
    'matches the real file for %i compressible bytes',
    async (size) => {
      const plain = new Blob([pattern(size)])
      const { publicKey } = await createRecoverySeed()
      const { file } = await sealFast(plain, 'pw', publicKey)
      expect(sealedSize(await compressedLength(plain), headerLength(FAST_KDF, true))).toBe(file.size)
    },
  )

  it('matches the real file for incompressible data and without a recovery key', async () => {
    const plain = new Blob([randomBytes(CHUNK_SIZE * 2 + 17)])
    const { file } = await sealFast(plain, 'pw')
    expect(sealedSize(await compressedLength(plain), headerLength(FAST_KDF, false))).toBe(file.size)
  })
})
