import { useEffect, useState } from 'react'
import { type RecoveryInfo, readRecoveryInfo } from '../data/recovery-store'
import { encodeRecoveryCode } from '../vtsk/recovery-code'
import { createRecoverySeed, recoveryId } from '../vtsk/recovery-v2'

export interface RecoveryPlan {
  info: RecoveryInfo
  code: string | null
}

export interface NewRecovery {
  info: RecoveryInfo
  code: string
}

export async function generateRecovery(): Promise<NewRecovery> {
  const { seed, publicKey } = await createRecoverySeed()
  const info = { id: await recoveryId(publicKey), publicKey, createdAt: Date.now() }
  const code = await encodeRecoveryCode(seed)
  seed.fill(0)
  return { info, code }
}

async function planRecovery(): Promise<RecoveryPlan> {
  const existing = await readRecoveryInfo()
  return existing === null ? generateRecovery() : { info: existing, code: null }
}

export function useRecoveryPlan(): RecoveryPlan | null {
  const [plan, setPlan] = useState<RecoveryPlan | null>(null)
  useEffect(() => {
    let alive = true
    void planRecovery().then((result) => {
      if (alive) {
        setPlan(result)
      }
      return result
    })
    return () => {
      alive = false
    }
  }, [])
  return plan
}
