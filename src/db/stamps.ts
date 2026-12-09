import type { VaultDB } from './db'
import { nextTick } from './clock'
import { getDeviceId } from './device'
import type { Stamp } from './types'

export async function newStamp(database: VaultDB): Promise<Stamp> {
  const d = await getDeviceId(database)
  return { t: nextTick(), d }
}

export function stampAll<F extends string>(fields: readonly F[], stamp: Stamp): Partial<Record<F, Stamp>> {
  const result: Partial<Record<F, Stamp>> = {}
  for (const field of fields) {
    result[field] = stamp
  }
  return result
}
