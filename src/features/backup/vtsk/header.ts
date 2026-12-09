import { type Bytes, concatBytes, equalBytes, fromUtf8, readU32, u32, utf8 } from './bytes'
import { MAC_LENGTH, MAGIC, MAX_HEADER_LENGTH, PREFIX_LENGTH } from './constants'
import { VaultError } from './errors'
import { headerSchemaV1, headerSchemaV2, type VaultHeader, type VaultHeaderV2 } from './header-schema'

export interface ParsedHeader {
  header: VaultHeader
  signed: Bytes
  mac: Bytes
  bodyOffset: number
}

export function encodeHeader(header: VaultHeaderV2): Bytes {
  const json = utf8(JSON.stringify(header))
  return concatBytes([MAGIC, new Uint8Array([header.v]), u32(json.length), json])
}

async function readSlice(file: Blob, start: number, end: number): Promise<Bytes> {
  return new Uint8Array(await file.slice(start, end).arrayBuffer())
}

function parseJson(bytes: Bytes, version: number): VaultHeader {
  let raw: unknown
  try {
    raw = JSON.parse(fromUtf8(bytes))
  } catch {
    throw new VaultError('corrupt')
  }
  const parsed = version === 1 ? headerSchemaV1.safeParse(raw) : headerSchemaV2.safeParse(raw)
  if (!parsed.success) {
    throw new VaultError('corrupt')
  }
  return parsed.data
}

function readVersion(prefix: Bytes): number {
  if (prefix.length < PREFIX_LENGTH || !equalBytes(prefix.slice(0, MAGIC.length), MAGIC)) {
    throw new VaultError('not-vtsk')
  }
  const version = prefix[MAGIC.length] ?? 0
  if (version !== 1 && version !== 2) {
    throw new VaultError('unsupported')
  }
  return version
}

export async function readHeader(file: Blob): Promise<ParsedHeader> {
  const prefix = await readSlice(file, 0, PREFIX_LENGTH)
  const version = readVersion(prefix)
  const length = readU32(prefix, MAGIC.length + 1)
  if (length === 0 || length > MAX_HEADER_LENGTH) {
    throw new VaultError('corrupt')
  }
  const rest = await readSlice(file, PREFIX_LENGTH, PREFIX_LENGTH + length + MAC_LENGTH)
  if (rest.length !== length + MAC_LENGTH) {
    throw new VaultError('corrupt')
  }
  const json = rest.slice(0, length)
  return {
    header: parseJson(json, version),
    signed: concatBytes([prefix, json]),
    mac: rest.slice(length),
    bodyOffset: PREFIX_LENGTH + length + MAC_LENGTH,
  }
}
