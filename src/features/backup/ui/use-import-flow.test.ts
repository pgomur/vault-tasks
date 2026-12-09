// @vitest-environment happy-dom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { deferred } from '@/test/deferred'
import { VaultError } from '../vtsk/errors'
import type { ParsedHeader } from '../vtsk/header'
import type { VaultSecret } from '../worker/protocol'
import type { FlowStep } from './flow-types'
import type { BackupReview } from './import-run'
import { emptyReview } from './test-review'
import { type BackupSource, type ImportFlow, useImportFlow } from './use-import-flow'

const mocks = vi.hoisted(() => ({
  readHeader: vi.fn<(file: Blob) => Promise<ParsedHeader>>(),
  openBackup: vi.fn<(file: Blob, secret: VaultSecret, onStep: (step: FlowStep) => void) => Promise<BackupReview>>(),
  applyBackup: vi.fn<(parsed: BackupReview['parsed'], mode: 'merge' | 'replace') => Promise<void>>(),
}))

vi.mock('../vtsk/header', () => ({ readHeader: mocks.readHeader }))
vi.mock('./import-run', () => ({ openBackup: mocks.openBackup }))
vi.mock('./apply-backup', () => ({ applyBackup: mocks.applyBackup }))

const FILE = new Blob(['sealed'])
const HEADER: ParsedHeader = {
  header: { v: 2, chunk: 65_536, salt: '', keys: [{ kind: 'password', salt: '', m: 8, t: 1, p: 1, wrap: '' }] },
  signed: new Uint8Array(0),
  mac: new Uint8Array(0),
  bodyOffset: 0,
}
const SOURCE: BackupSource = { file: FILE, header: HEADER.header }
const PASSWORD: VaultSecret = { kind: 'password', value: 'pw' }
type Current = () => ImportFlow

function setup(): Current {
  const view = renderHook(() => useImportFlow())
  return () => view.result.current
}

let review: BackupReview

beforeEach(async () => {
  review = await emptyReview()
  mocks.readHeader.mockReset().mockResolvedValue(HEADER)
  mocks.openBackup.mockReset().mockResolvedValue(review)
  mocks.applyBackup.mockReset().mockResolvedValue()
})

afterEach(cleanup)

describe('import flow: choosing a file', () => {
  it('starts by asking for a file', () => {
    expect(setup()().stage).toEqual({ kind: 'file', error: null })
  })

  it('stays on the file step and explains why when the file is not a backup', async () => {
    mocks.readHeader.mockRejectedValue(new VaultError('not-vtsk'))
    const flow = setup()
    act(() => {
      flow().choose(FILE)
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'file', error: 'not-vtsk' })
    })
  })

  it('asks for the password once the header reads', async () => {
    const flow = setup()
    act(() => {
      flow().choose(FILE)
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'unlock', source: SOURCE, error: null, secret: 'password' })
    })
  })
})

describe('import flow: unlocking', () => {
  it('lets the user retry with the same kind of secret after a wrong one', async () => {
    mocks.openBackup.mockRejectedValue(new VaultError('wrong-secret'))
    const flow = setup()
    act(() => {
      flow().unlock(SOURCE, { kind: 'recovery', value: 'BAD' })
    })
    expect(flow().stage).toEqual({ kind: 'working', step: 'key' })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'unlock', source: SOURCE, error: 'wrong-secret', secret: 'recovery' })
    })
  })

  it('stops with an error when the file turns out to be damaged', async () => {
    mocks.openBackup.mockRejectedValue(new VaultError('corrupt'))
    const flow = setup()
    act(() => {
      flow().unlock(SOURCE, PASSWORD)
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'error', code: 'corrupt' })
    })
  })

  it('shows decryption progress and then the review', async () => {
    const gate = deferred()
    mocks.openBackup.mockImplementation(async (_file, _secret, onStep) => {
      onStep('decrypt')
      await gate.promise
      return review
    })
    const flow = setup()
    act(() => {
      flow().unlock(SOURCE, PASSWORD)
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'working', step: 'decrypt' })
    })
    act(() => {
      gate.resolve()
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'review', review })
    })
    expect(mocks.openBackup).toHaveBeenCalledWith(FILE, PASSWORD, expect.any(Function))
  })
})

describe('import flow: applying', () => {
  it.each(['merge', 'replace'] as const)('applies the backup in %s mode', async (mode) => {
    const flow = setup()
    act(() => {
      flow().confirm(review, mode)
    })
    expect(flow().stage).toEqual({ kind: 'working', step: 'apply' })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'done' })
    })
    expect(mocks.applyBackup).toHaveBeenCalledWith(review.parsed, mode)
  })

  it('reports a failure while applying', async () => {
    mocks.applyBackup.mockRejectedValue(new Error('quota exceeded'))
    const flow = setup()
    act(() => {
      flow().confirm(review, 'merge')
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'error', code: 'corrupt' })
    })
  })

  it('can start over after an error', async () => {
    mocks.openBackup.mockRejectedValue(new VaultError('too-large'))
    const flow = setup()
    act(() => {
      flow().unlock(SOURCE, PASSWORD)
    })
    await waitFor(() => {
      expect(flow().stage).toEqual({ kind: 'error', code: 'too-large' })
    })
    act(() => {
      flow().restart()
    })
    expect(flow().stage).toEqual({ kind: 'file', error: null })
  })
})
