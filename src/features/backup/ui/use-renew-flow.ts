import { useCallback, useState } from 'react'
import { saveRecoveryInfo } from '../data/recovery-store'
import { generateRecovery, type NewRecovery } from './use-fresh-recovery'

export type RenewStage =
  { kind: 'confirm' } | { kind: 'show'; recovery: NewRecovery } | { kind: 'done' } | { kind: 'error' }

export interface RenewFlow {
  stage: RenewStage
  saved: boolean
  setSaved: (saved: boolean) => void
  create: () => void
  save: () => void
}

export function useRenewFlow(): RenewFlow {
  const [stage, setStage] = useState<RenewStage>({ kind: 'confirm' })
  const [saved, setSaved] = useState(false)
  const show = useCallback((pending: Promise<RenewStage>) => {
    void pending.then(
      (resolved) => {
        setStage(resolved)
        return resolved
      },
      () => {
        setStage({ kind: 'error' })
      },
    )
  }, [])
  const create = useCallback(() => {
    show(generateRecovery().then((recovery): RenewStage => ({ kind: 'show', recovery })))
  }, [show])
  const save = useCallback(() => {
    if (stage.kind === 'show' && saved) {
      show(saveRecoveryInfo(stage.recovery.info).then((): RenewStage => ({ kind: 'done' })))
    }
  }, [saved, show, stage])
  return { stage, saved, setSaved, create, save }
}
