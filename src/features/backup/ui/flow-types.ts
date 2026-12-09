import type { VaultErrorCode } from '../vtsk/errors'
import type { VaultStep } from '../worker/protocol'

export type FlowStep = VaultStep | 'save' | 'apply'

export function errorCode(error: unknown): VaultErrorCode {
  return typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string'
    ? toCode(error.code)
    : 'corrupt'
}

function toCode(value: string): VaultErrorCode {
  return value === 'not-vtsk' ||
    value === 'unsupported' ||
    value === 'wrong-secret' ||
    value === 'corrupt' ||
    value === 'too-large'
    ? value
    : 'corrupt'
}
