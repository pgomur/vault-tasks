import { localState } from '../data/apply'
import { type ParsedPayload, parsePayload } from '../data/payload'
import { type Counts, liveCounts } from '../data/plan'
import { buildPreviews, type ImportPreviews } from '../data/preview'
import { readTotals } from '../data/use-vault-totals'
import { openInWorker } from '../worker/vault-client'
import type { VaultSecret } from '../worker/protocol'
import type { FlowStep } from './flow-types'

export interface BackupReview {
  parsed: ParsedPayload
  previews: ImportPreviews
  local: Counts
  backup: Counts
}

export async function openBackup(
  file: Blob,
  secret: VaultSecret,
  onStep: (step: FlowStep) => void,
): Promise<BackupReview> {
  const plain = await openInWorker(file, secret, onStep)
  const parsed = await parsePayload(plain)
  const [state, local] = await Promise.all([localState(), readTotals()])
  return { parsed, previews: buildPreviews(parsed.manifest, state), local, backup: liveCounts(parsed.manifest) }
}
