import type { Attachment, Project, Task } from '@/db/types'
import { concatBytes, equalBytes, fromUtf8, readU32, u32, utf8 } from '../vtsk/bytes'
import { VaultError } from '../vtsk/errors'
import { type Manifest, manifestSchema } from './manifest-schema'

const MAGIC = utf8('VTDB')
const PREFIX = MAGIC.length + 4
const MAX_MANIFEST = 512 * 1024 * 1024

export interface VaultContents {
  tasks: Task[]
  projects: Project[]
  attachments: Attachment[]
  data: ReadonlyMap<string, ArrayBuffer>
}

export interface ParsedPayload {
  manifest: Manifest
  data: ReadonlyMap<string, Blob>
}

export function buildPayload(contents: VaultContents, exportedAt: number): Blob {
  const parts: ArrayBuffer[] = []
  const attachments = contents.attachments.map((attachment) => {
    const data = attachment.deleted === undefined ? contents.data.get(attachment.id) : undefined
    if (data !== undefined) {
      parts.push(data)
    }
    return { ...attachment, bytes: data?.byteLength ?? 0 }
  })
  const manifest: Manifest = {
    format: 1,
    exportedAt,
    tasks: contents.tasks,
    projects: contents.projects,
    attachments,
  }
  const json = utf8(JSON.stringify(manifest))
  return new Blob([concatBytes([MAGIC, u32(json.length)]), json, ...parts])
}

function parseManifest(bytes: Uint8Array): Manifest {
  let raw: unknown
  try {
    raw = JSON.parse(fromUtf8(bytes))
  } catch {
    throw new VaultError('corrupt')
  }
  const parsed = manifestSchema.safeParse(raw)
  if (!parsed.success) {
    throw new VaultError('corrupt')
  }
  return parsed.data
}

function sliceData(manifest: Manifest, payload: Blob, start: number): Map<string, Blob> {
  const data = new Map<string, Blob>()
  let offset = start
  for (const attachment of manifest.attachments) {
    data.set(attachment.id, payload.slice(offset, offset + attachment.bytes))
    offset += attachment.bytes
  }
  if (offset !== payload.size) {
    throw new VaultError('corrupt')
  }
  return data
}

export async function parsePayload(payload: Blob): Promise<ParsedPayload> {
  const prefix = new Uint8Array(await payload.slice(0, PREFIX).arrayBuffer())
  if (prefix.length !== PREFIX || !equalBytes(prefix.slice(0, MAGIC.length), MAGIC)) {
    throw new VaultError('corrupt')
  }
  const length = readU32(prefix, MAGIC.length)
  if (length > MAX_MANIFEST || PREFIX + length > payload.size) {
    throw new VaultError('corrupt')
  }
  const manifest = parseManifest(new Uint8Array(await payload.slice(PREFIX, PREFIX + length).arrayBuffer()))
  return { manifest, data: sliceData(manifest, payload, PREFIX + length) }
}
