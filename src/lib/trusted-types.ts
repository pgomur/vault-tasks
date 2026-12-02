interface TrustedTypePolicyRules {
  createHTML?: (input: string) => string
  createScriptURL?: (input: string) => string
}

interface TrustedTypePolicy {
  createScriptURL(input: string): string
}

interface TrustedTypePolicyFactory {
  createPolicy(name: string, rules: TrustedTypePolicyRules): TrustedTypePolicy
}

declare global {
  interface Window {
    trustedTypes?: TrustedTypePolicyFactory
  }
}

export const ALLOWED_INLINE_HTML: ReadonlySet<string> = new Set([
  '[data-radix-select-viewport]{scrollbar-width:none;-ms-overflow-style:none;-webkit-overflow-scrolling:touch;}[data-radix-select-viewport]::-webkit-scrollbar{display:none}',
])

export function allowInlineHtml(input: string): string {
  if (!ALLOWED_INLINE_HTML.has(input)) {
    throw new TypeError('Inline HTML blocked by the Trusted Types policy')
  }
  return input
}

export function installDefaultPolicy(): void {
  window.trustedTypes?.createPolicy('default', { createHTML: allowInlineHtml })
}

export function createPolicy(name: string, rules: TrustedTypePolicyRules): TrustedTypePolicy | undefined {
  return window.trustedTypes?.createPolicy(name, rules)
}
