import { createSignal, useSignal } from './stored-value'

const CHECK_INTERVAL_MS = 60 * 60 * 1000

export interface UpdateWorker {
  readonly state: string
  postMessage: (message: unknown, transfer: Transferable[]) => void
  addEventListener: (type: 'statechange', listener: () => void) => void
}

export interface UpdateRegistration {
  readonly waiting: UpdateWorker | null
  readonly installing: UpdateWorker | null
  addEventListener: (type: 'updatefound', listener: () => void) => void
  update: () => Promise<unknown>
}

export interface UpdateContainer {
  readonly controller: unknown
  addEventListener: (type: 'controllerchange', listener: () => void, options: { once: boolean }) => void
}

const waiting = createSignal<UpdateWorker | null>(null)

export function waitingWorker(): UpdateWorker | null {
  return waiting.get()
}

export function useWaitingWorker(): UpdateWorker | null {
  return useSignal(waiting)
}

function offer(worker: UpdateWorker | null, container: UpdateContainer): void {
  if (worker !== null && container.controller !== null) {
    waiting.set(worker)
  }
}

export function trackUpdates(registration: UpdateRegistration, container: UpdateContainer): void {
  offer(registration.waiting, container)
  registration.addEventListener('updatefound', () => {
    const installing = registration.installing
    installing?.addEventListener('statechange', () => {
      if (installing.state === 'installed') {
        offer(installing, container)
      }
    })
  })
  globalThis.setInterval(() => {
    void registration.update().catch(() => null)
  }, CHECK_INTERVAL_MS)
}

export function applyUpdate(
  worker: UpdateWorker,
  container: UpdateContainer,
  reload: () => void = () => {
    globalThis.location.reload()
  },
): void {
  container.addEventListener('controllerchange', reload, { once: true })
  worker.postMessage({ type: 'SKIP_WAITING' }, [])
}

export function dismissUpdate(): void {
  waiting.set(null)
}
