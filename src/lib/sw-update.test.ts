import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  applyUpdate,
  dismissUpdate,
  trackUpdates,
  type UpdateContainer,
  type UpdateRegistration,
  type UpdateWorker,
  waitingWorker,
} from './sw-update'

interface TestWorker extends UpdateWorker {
  state: string
  messages: unknown[]
  emit: () => void
}

function worker(): TestWorker {
  const events = new EventTarget()
  const created: TestWorker = {
    state: 'installing',
    messages: [],
    postMessage: (message) => {
      created.messages.push(message)
    },
    addEventListener: (type, listener) => {
      events.addEventListener(type, listener)
    },
    emit: () => {
      events.dispatchEvent(new Event('statechange'))
    },
  }
  return created
}

function registration(): UpdateRegistration & {
  waiting: UpdateWorker | null
  installing: UpdateWorker | null
  found: () => void
} {
  const events = new EventTarget()
  return {
    waiting: null,
    installing: null,
    addEventListener: (type, listener) => {
      events.addEventListener(type, listener)
    },
    update: () => Promise.resolve(true),
    found: () => {
      events.dispatchEvent(new Event('updatefound'))
    },
  }
}

function container(controller: object | null): UpdateContainer & { change: () => void } {
  const events = new EventTarget()
  return {
    controller,
    addEventListener: (type, listener, options) => {
      events.addEventListener(type, listener, options)
    },
    change: () => {
      events.dispatchEvent(new Event('controllerchange'))
    },
  }
}

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  dismissUpdate()
  vi.useRealTimers()
})

describe('service worker updates', () => {
  it('offers a worker that is already waiting, but not on the first install', () => {
    const current = registration()
    current.waiting = worker()
    trackUpdates(current, container(null))
    expect(waitingWorker()).toBeNull()
    trackUpdates(current, container({}))
    expect(waitingWorker()).toBe(current.waiting)
  })

  it('offers a new worker once it finishes installing and checks for updates every hour', () => {
    const current = registration()
    const update = vi.spyOn(current, 'update')
    trackUpdates(current, container({}))
    const next = worker()
    current.installing = next
    current.found()
    expect(waitingWorker()).toBeNull()
    next.state = 'installed'
    next.emit()
    expect(waitingWorker()).toBe(next)
    vi.advanceTimersByTime(3_600_000)
    expect(update).toHaveBeenCalledTimes(1)
  })

  it('posts SKIP_WAITING and reloads once the new worker takes control', () => {
    const next = worker()
    const controlled = container({})
    const reload = vi.fn<() => void>()
    applyUpdate(next, controlled, reload)
    expect(next.messages).toEqual([{ type: 'SKIP_WAITING' }])
    controlled.change()
    controlled.change()
    expect(reload).toHaveBeenCalledTimes(1)
  })
})
