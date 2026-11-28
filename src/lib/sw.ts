interface TrustedTypePolicyFactory {
  createPolicy(
    name: string,
    rules: { createScriptURL: (input: string) => string },
  ): {
    createScriptURL(input: string): string
  }
}
declare global {
  interface Window {
    trustedTypes?: TrustedTypePolicyFactory
  }
}

const SW_URL = './sw.js'

export function registerServiceWorker(): void {
  if (!('serviceWorker' in navigator)) {
    return
  }
  const policy = window.trustedTypes?.createPolicy('vault-tasks-sw', {
    createScriptURL: (input) => {
      if (input !== SW_URL) {
        throw new TypeError(`URL de service worker no permitida: ${input}`)
      }
      return input
    },
  })
  const url = policy === undefined ? SW_URL : policy.createScriptURL(SW_URL)
  navigator.serviceWorker.register(url, { scope: './' }).catch((err: unknown) => {
    console.error('No se pudo registrar el service worker', err)
  })
}
