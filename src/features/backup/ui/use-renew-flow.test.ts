// @vitest-environment happy-dom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { RecoveryInfo } from '../data/recovery-store'
import type { NewRecovery } from './use-fresh-recovery'
import { type RenewFlow, useRenewFlow } from './use-renew-flow'

const mocks = vi.hoisted(() => ({
  generateRecovery: vi.fn<() => Promise<NewRecovery>>(),
  saveRecoveryInfo: vi.fn<(info: RecoveryInfo) => Promise<void>>(),
}))

vi.mock('./use-fresh-recovery', () => ({ generateRecovery: mocks.generateRecovery }))
vi.mock('../data/recovery-store', () => ({ saveRecoveryInfo: mocks.saveRecoveryInfo }))

const RECOVERY: NewRecovery = {
  info: { id: 'abc', publicKey: { ec: new Uint8Array(1), kem: new Uint8Array(1) }, createdAt: 1 },
  code: 'AAAA-BBBB',
}

type Current = () => RenewFlow

function setup(): Current {
  const view = renderHook(() => useRenewFlow())
  return () => view.result.current
}

async function shown(flow: Current): Promise<void> {
  act(() => {
    flow().create()
  })
  await waitFor(() => {
    expect(flow().stage).toEqual({ kind: 'show', recovery: RECOVERY })
  })
}

function confirmAndSave(flow: Current): void {
  act(() => {
    flow().setSaved(true)
  })
  act(() => {
    flow().save()
  })
}

beforeEach(() => {
  mocks.generateRecovery.mockReset().mockResolvedValue(RECOVERY)
  mocks.saveRecoveryInfo.mockReset().mockResolvedValue()
})

afterEach(cleanup)

describe('renewing the recovery key: happy path', () => {
  it('asks for confirmation first and generates nothing', () => {
    const flow = setup()
    expect(flow().stage).toEqual({ kind: 'confirm' })
    expect(flow().saved).toBe(false)
    expect(mocks.generateRecovery).not.toHaveBeenCalled()
  })

  it('shows the new code without replacing the old key yet', async () => {
    const flow = setup()
    await shown(flow)
    expect(mocks.saveRecoveryInfo).not.toHaveBeenCalled()
  })

  it('replaces the key once the user confirms the code is written down', async () => {
    const flow = setup()
    await shown(flow)
    confirmAndSave(flow)
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'done' })
    })
    expect(mocks.saveRecoveryInfo).toHaveBeenCalledWith(RECOVERY.info)
  })
})

describe('renewing the recovery key: guards and failures', () => {
  it('keeps the old key while the user has not confirmed', async () => {
    const flow = setup()
    await shown(flow)
    act(() => {
      flow().save()
    })
    expect(flow().stage.kind).toBe('show')
    expect(mocks.saveRecoveryInfo).not.toHaveBeenCalled()
  })

  it('ignores save before a code exists', () => {
    const flow = setup()
    confirmAndSave(flow)
    expect(flow().stage).toEqual({ kind: 'confirm' })
    expect(mocks.saveRecoveryInfo).not.toHaveBeenCalled()
  })

  it('shows an error when the key cannot be generated', async () => {
    mocks.generateRecovery.mockRejectedValue(new Error('no entropy'))
    const flow = setup()
    act(() => {
      flow().create()
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'error' })
    })
  })

  it('shows an error when the new key cannot be stored', async () => {
    mocks.saveRecoveryInfo.mockRejectedValue(new Error('quota exceeded'))
    const flow = setup()
    await shown(flow)
    confirmAndSave(flow)
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'error' })
    })
  })
})
