import type { Messages, ValidationKey } from './en'

function isValidationKey(messages: Messages, key: string): key is ValidationKey {
  return Object.hasOwn(messages.validation, key)
}

export function validationMessage(messages: Messages, key?: string): string | null {
  if (key === undefined) {
    return null
  }
  return isValidationKey(messages, key) ? messages.validation[key] : key
}
