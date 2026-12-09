import { buildPayload } from '../data/payload'
import { readVault } from '../data/read-vault'
import { markExported, type RecoveryInfo, saveRecoveryInfo } from '../data/recovery-store'
import { sealInWorker } from '../worker/vault-client'
import type { FlowStep } from './flow-types'
import { type SaveTarget, saveSealed } from './save-target'

export interface ExportJob {
  password: string
  recovery: RecoveryInfo | null
  isNewRecovery: boolean
  target: SaveTarget
  onStep: (step: FlowStep) => void
}

export async function runExport(job: ExportJob): Promise<void> {
  job.onStep('key')
  const now = Date.now()
  const plain = buildPayload(await readVault(), now)
  const recoveryKey =
    job.recovery === null
      ? null
      : { ec: job.recovery.publicKey.ec.slice().buffer, kem: job.recovery.publicKey.kem.slice().buffer }
  const sealed = await sealInWorker({ plain, password: job.password, recoveryKey, target: job.target.file }, job.onStep)
  job.onStep('save')
  saveSealed(job.target, sealed)
  if (job.recovery !== null && job.isNewRecovery) {
    await saveRecoveryInfo(job.recovery)
  }
  await markExported(now)
}
