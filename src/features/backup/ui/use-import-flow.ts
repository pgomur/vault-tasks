import { useCallback, useState } from 'react'
import type { ImportMode } from '../data/apply'
import type { VaultErrorCode } from '../vtsk/errors'
import { readHeader } from '../vtsk/header'
import type { VaultHeader } from '../vtsk/header-schema'
import type { VaultSecret } from '../worker/protocol'
import { errorCode, type FlowStep } from './flow-types'
import { applyBackup } from './apply-backup'
import { type BackupReview, openBackup } from './import-run'

export interface BackupSource {
  file: Blob
  header: VaultHeader
}

export type ImportStage =
  | { kind: 'file'; error: VaultErrorCode | null }
  | { kind: 'unlock'; source: BackupSource; error: VaultErrorCode | null; secret: VaultSecret['kind'] }
  | { kind: 'working'; step: FlowStep }
  | { kind: 'review'; review: BackupReview }
  | { kind: 'done' }
  | { kind: 'error'; code: VaultErrorCode }

export interface ImportFlow {
  stage: ImportStage
  choose: (file: Blob) => void
  unlock: (source: BackupSource, secret: VaultSecret) => void
  confirm: (review: BackupReview, mode: ImportMode) => void
  restart: () => void
}

async function stageForFile(file: Blob): Promise<ImportStage> {
  try {
    const parsed = await readHeader(file)
    return { kind: 'unlock', source: { file, header: parsed.header }, error: null, secret: 'password' }
  } catch (error) {
    return { kind: 'file', error: errorCode(error) }
  }
}

async function stageForUnlock(
  source: BackupSource,
  secret: VaultSecret,
  onStep: (step: FlowStep) => void,
): Promise<ImportStage> {
  try {
    return { kind: 'review', review: await openBackup(source.file, secret, onStep) }
  } catch (error) {
    const code = errorCode(error)
    return code === 'wrong-secret'
      ? { kind: 'unlock', source, error: code, secret: secret.kind }
      : { kind: 'error', code }
  }
}

async function stageForApply(review: BackupReview, mode: ImportMode): Promise<ImportStage> {
  try {
    await applyBackup(review.parsed, mode)
    return { kind: 'done' }
  } catch (error) {
    return { kind: 'error', code: errorCode(error) }
  }
}

export function useImportFlow(): ImportFlow {
  const [stage, setStage] = useState<ImportStage>({ kind: 'file', error: null })
  const show = useCallback((pending: Promise<ImportStage>) => {
    void pending.then((resolved) => {
      setStage(resolved)
      return resolved
    })
  }, [])
  const onStep = useCallback((step: FlowStep) => {
    setStage({ kind: 'working', step })
  }, [])
  const choose = useCallback(
    (file: Blob) => {
      show(stageForFile(file))
    },
    [show],
  )
  const unlock = useCallback(
    (source: BackupSource, secret: VaultSecret) => {
      onStep('key')
      show(stageForUnlock(source, secret, onStep))
    },
    [onStep, show],
  )
  const confirm = useCallback(
    (review: BackupReview, mode: ImportMode) => {
      onStep('apply')
      show(stageForApply(review, mode))
    },
    [onStep, show],
  )
  const restart = useCallback(() => {
    setStage({ kind: 'file', error: null })
  }, [])
  return { stage, choose, unlock, confirm, restart }
}
