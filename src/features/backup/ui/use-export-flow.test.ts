// @vitest-environment happy-dom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { deferred } from '@/test/deferred'
import { VaultError } from '../vtsk/errors'
import type { ExportJob } from './export-run'
import type { SaveTarget } from './save-target'
import type { RecoveryPlan } from './use-fresh-recovery'
import { type ExportFlow, useExportFlow } from './use-export-flow'

const mocks = vi.hoisted(() => ({
  plan: null as RecoveryPlan | null,
  target: { name: 'backup.vtsk', file: null } as SaveTarget | null,
  runExport: vi.fn<(job: ExportJob) => Promise<void>>(),
}))

vi.mock('./use-strength-kit', () => ({
  useStrengthKit: () => ({ score: (value: string) => (value.startsWith('weak') ? 1 : 4), passphrase: () => 'x' }),
}))
vi.mock('./use-fresh-recovery', () => ({ useRecoveryPlan: () => mocks.plan }))
vi.mock('./save-target', () => ({
  backupFileName: () => 'backup.vtsk',
  pickSaveTarget: () => Promise.resolve(mocks.target),
}))
vi.mock('./export-run', () => ({ runExport: mocks.runExport }))

const INFO = { id: 'abc', publicKey: { ec: new Uint8Array(1), kem: new Uint8Array(1) }, createdAt: 1 }
const GOOD = 'correct horse battery staple'

type Current = () => ExportFlow

function setup(): Current {
  const view = renderHook(() => useExportFlow())
  return () => view.result.current
}

function typePassword(flow: Current, value: string, confirm = value): void {
  act(() => {
    flow().password.setValue(value)
  })
  act(() => {
    flow().password.setConfirm(confirm)
  })
}

function next(flow: Current): void {
  act(() => {
    flow().next()
  })
}

function settle(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0)
  })
}

beforeEach(() => {
  mocks.plan = { info: INFO, code: null }
  mocks.target = { name: 'backup.vtsk', file: null }
  mocks.runExport.mockReset()
  mocks.runExport.mockResolvedValue()
})

afterEach(cleanup)

describe('export flow: password step', () => {
  it('does not start until the password is confirmed', () => {
    const flow = setup()
    expect(flow().attempted).toBe(false)
    typePassword(flow, GOOD, 'something else')
    next(flow)
    expect(flow().attempted).toBe(true)
    expect(flow().password.problem).toBe('mismatch')
    expect(flow().stage).toEqual({ kind: 'password' })
    expect(mocks.runExport).not.toHaveBeenCalled()
  })

  it('rejects short and weak passwords', () => {
    const flow = setup()
    typePassword(flow, 'short')
    expect(flow().password.problem).toBe('tooShort')
    typePassword(flow, 'weak but long enough')
    expect(flow().password.problem).toBe('tooWeak')
    expect(flow().password.ready).toBe(false)
  })

  it('does nothing while the recovery plan is still loading', () => {
    mocks.plan = null
    const flow = setup()
    typePassword(flow, GOOD)
    act(() => {
      flow().next()
      flow().start()
    })
    expect(flow().stage).toEqual({ kind: 'password' })
    expect(mocks.runExport).not.toHaveBeenCalled()
  })
})

describe('export flow: recovery key', () => {
  it('goes straight to sealing when a recovery key already exists', async () => {
    const flow = setup()
    typePassword(flow, GOOD)
    next(flow)
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'done', name: 'backup.vtsk' })
    })
    expect(mocks.runExport).toHaveBeenCalledWith(
      expect.objectContaining({ password: GOOD, recovery: INFO, isNewRecovery: false }),
    )
  })

  it('shows a new recovery code before sealing, and can go back', async () => {
    mocks.plan = { info: INFO, code: 'CODE' }
    const flow = setup()
    typePassword(flow, GOOD)
    next(flow)
    expect(flow().stage).toEqual({ kind: 'recovery' })
    act(() => {
      flow().back()
    })
    expect(flow().stage).toEqual({ kind: 'password' })
    next(flow)
    act(() => {
      flow().start()
    })
    await waitFor(() => {
      expect(flow().stage.kind).toBe('done')
    })
    expect(mocks.runExport).toHaveBeenCalledWith(expect.objectContaining({ isNewRecovery: true }))
  })
})

describe('export flow: sealing', () => {
  it('reports each step while sealing', async () => {
    const gate = deferred()
    mocks.runExport.mockImplementation(async (job) => {
      job.onStep('encrypt')
      await gate.promise
    })
    const flow = setup()
    typePassword(flow, GOOD)
    next(flow)
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'working', step: 'encrypt' })
    })
    act(() => {
      gate.resolve()
    })
    await waitFor(() => {
      expect(flow().stage.kind).toBe('done')
    })
  })

  it('stays where it was when the user cancels the save dialog', async () => {
    mocks.plan = { info: INFO, code: 'CODE' }
    mocks.target = null
    const flow = setup()
    typePassword(flow, GOOD)
    next(flow)
    await act(async () => {
      flow().start()
      await settle()
    })
    expect(flow().stage).toEqual({ kind: 'recovery' })
    expect(mocks.runExport).not.toHaveBeenCalled()
  })

  it.each([
    [new VaultError('too-large'), 'too-large'],
    [new Error('disk full'), 'corrupt'],
  ])('turns a failure into an error stage (%s)', async (error, code) => {
    mocks.runExport.mockRejectedValue(error)
    const flow = setup()
    typePassword(flow, GOOD)
    next(flow)
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'error', code })
    })
  })
})
