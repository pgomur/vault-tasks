import { describe, expect, it } from 'vitest'
import { decodeRecoveryCode, encodeRecoveryCode } from './recovery-code'
import { createRecoverySeed, deriveRecovery, recoveryId } from './recovery-v2'
import { openWithCode, openWithPassword, pattern, sealFast } from './test-helpers'

function recoveryEpk(text: string): string[] {
  return [...(/"kind":"recovery","epk":"([^"]+)"/u.exec(text) ?? [])]
}

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'

describe('recovery code', () => {
  it('encodes the 32 byte seed as 14 groups and decodes forgiving input', async () => {
    const { seed } = await createRecoverySeed()
    const code = await encodeRecoveryCode(seed)
    expect(code).toMatch(/^(?:[0-9A-HJKMNP-TV-Z]{4}-){13}[0-9A-HJKMNP-TV-Z]{4}$/u)
    expect(await decodeRecoveryCode(code)).toEqual(seed)
    const sloppy = code.toLowerCase().replaceAll('-', ' ').replaceAll('0', 'o').replaceAll('1', 'l')
    expect(await decodeRecoveryCode(sloppy)).toEqual(seed)
  })

  it('rejects typos through the checksum', async () => {
    const code = await encodeRecoveryCode((await createRecoverySeed()).seed)
    const typo = ALPHABET.charAt((ALPHABET.indexOf(code.charAt(0)) + 1) % ALPHABET.length) + code.slice(1)
    expect(await decodeRecoveryCode(typo)).toBeNull()
    expect(await decodeRecoveryCode(code.slice(5))).toBeNull()
    expect(await decodeRecoveryCode('U'.repeat(56))).toBeNull()
  })
})

describe('hybrid recovery key', () => {
  it('derives the same P-384 and ML-KEM-1024 public keys from the seed every time', async () => {
    const { seed, publicKey } = await createRecoverySeed()
    const again = await deriveRecovery(seed)
    expect([again.ec, again.kem]).toEqual([publicKey.ec, publicKey.kem])
    expect([publicKey.ec.length, publicKey.kem.length]).toEqual([97, 1568])
    expect(await recoveryId(publicKey)).toMatch(/^[0-9a-f]{16}$/u)
  })

  it('opens a backup with the recovery code instead of the password', async () => {
    const { seed, publicKey } = await createRecoverySeed()
    const plain = pattern(1000)
    const { file } = await sealFast(new Blob([plain]), 'forgotten', publicKey)
    expect(await openWithCode(file, await encodeRecoveryCode(seed))).toEqual(plain)
    expect(await openWithPassword(file, 'forgotten')).toEqual(plain)
  })

  it('rejects another recovery code and backups without a recovery slot', async () => {
    const { publicKey } = await createRecoverySeed()
    const other = await encodeRecoveryCode((await createRecoverySeed()).seed)
    const withSlot = (await sealFast(new Blob(['x']), 'pw', publicKey)).file
    const withoutSlot = (await sealFast(new Blob(['x']), 'pw')).file
    await expect(openWithCode(withSlot, other)).rejects.toThrow('wrong-secret')
    await expect(openWithCode(withoutSlot, other)).rejects.toThrow('wrong-secret')
  })

  it('does not reveal the recovery key or the date in the readable header', async () => {
    const { publicKey } = await createRecoverySeed()
    const sealed = await sealFast(new Blob(['x']), 'pw', publicKey)
    const head = new TextDecoder().decode(new Uint8Array(await sealed.file.slice(0, 4000).arrayBuffer()))
    expect(head).not.toContain('created')
    expect(head).not.toContain('"id"')
    expect(head).not.toContain('rpk')
    const again = new TextDecoder().decode(
      new Uint8Array(await (await sealFast(new Blob(['x']), 'pw', publicKey)).file.slice(0, 4000).arrayBuffer()),
    )
    expect(recoveryEpk(head)).not.toEqual(recoveryEpk(again))
  })
})
