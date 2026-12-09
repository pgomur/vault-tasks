import { trackUpdates } from './sw-update'
import { createPolicy } from './trusted-types'

const SW_URL = './sw.js'

export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) {
    return
  }
  const policy = createPolicy('vault-tasks-sw', {
    createScriptURL: (input) => {
      if (input !== SW_URL) {
        throw new TypeError(`Service worker URL not allowed: ${input}`)
      }
      return input
    },
  })
  const url = policy === undefined ? SW_URL : policy.createScriptURL(SW_URL)
  navigator.serviceWorker.register(url, { scope: './' }).then(
    (registration) => {
      trackUpdates(registration, navigator.serviceWorker)
      return registration
    },
    (err: unknown) => {
      console.error('Service worker registration failed', err)
    },
  )
}
