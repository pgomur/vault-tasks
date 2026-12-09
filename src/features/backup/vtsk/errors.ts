export const VAULT_ERRORS = ['not-vtsk', 'unsupported', 'wrong-secret', 'corrupt', 'too-large'] as const
export type VaultErrorCode = (typeof VAULT_ERRORS)[number]

export class VaultError extends Error {
  readonly code: VaultErrorCode

  constructor(code: VaultErrorCode) {
    super(code)
    this.name = 'VaultError'
    this.code = code
  }
}

export function isVaultErrorCode(value: unknown): value is VaultErrorCode {
  return typeof value === 'string' && (VAULT_ERRORS as readonly string[]).includes(value)
}
