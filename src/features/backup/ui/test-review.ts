import { parsePayload } from '../data/payload'
import { buildPreviews } from '../data/preview'
import type { BackupReview } from './import-run'

const COUNTS = { tasks: 0, projects: 0, attachments: 0 }
const EMPTY_STATE = { tasks: new Map(), projects: new Map(), attachments: new Map() }

export async function emptyReview(): Promise<BackupReview> {
  const json = new TextEncoder().encode('{"format":1,"exportedAt":1,"tasks":[],"projects":[],"attachments":[]}')
  const length = new Uint8Array(4)
  new DataView(length.buffer).setUint32(0, json.length)
  const parsed = await parsePayload(new Blob([new TextEncoder().encode('VTDB'), length, json]))
  return { parsed, previews: buildPreviews(parsed.manifest, EMPTY_STATE), local: COUNTS, backup: COUNTS }
}
