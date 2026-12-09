import { type Bytes, concatBytes, equalBytes } from './bytes'
import { sha256 } from './keys'

const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const SECRET_LENGTH = 32
const CHECK_LENGTH = 3
const CODE_LENGTH = 56
const GROUP = 4

function encodeBase32(bytes: Uint8Array): string {
  let bits = 0
  let value = 0
  let output = ''
  for (const byte of bytes) {
    value = ((value << 8) | byte) & 0xffff
    bits += 8
    while (bits >= 5) {
      output += ALPHABET[(value >>> (bits - 5)) & 31] ?? ''
      bits -= 5
    }
  }
  return output
}

function decodeBase32(text: string): Bytes | null {
  const bytes: number[] = []
  let bits = 0
  let value = 0
  for (const char of text) {
    const index = ALPHABET.indexOf(char)
    if (index === -1) {
      return null
    }
    value = ((value << 5) | index) & 0xffff
    bits += 5
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return new Uint8Array(bytes)
}

function normalize(code: string): string {
  return code.toUpperCase().replaceAll(/[\s-]/gu, '').replaceAll('O', '0').replaceAll(/[IL]/gu, '1')
}

export async function encodeRecoveryCode(secret: Bytes): Promise<string> {
  const check = (await sha256(secret)).slice(0, CHECK_LENGTH)
  const text = encodeBase32(concatBytes([secret, check]))
  return (text.match(new RegExp(`.{1,${GROUP}}`, 'gu')) ?? []).join('-')
}

export async function decodeRecoveryCode(code: string): Promise<Bytes | null> {
  const text = normalize(code)
  if (text.length !== CODE_LENGTH) {
    return null
  }
  const bytes = decodeBase32(text)
  if (bytes === null || bytes.length !== SECRET_LENGTH + CHECK_LENGTH) {
    return null
  }
  const secret = bytes.slice(0, SECRET_LENGTH)
  const check = (await sha256(secret)).slice(0, CHECK_LENGTH)
  return equalBytes(check, bytes.slice(SECRET_LENGTH)) ? secret : null
}
