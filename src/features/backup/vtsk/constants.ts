import { type Bytes, utf8 } from './bytes'

export const MAGIC = utf8('VTSK')
export const FORMAT_VERSION = 2
export const SUPPORTED_VERSIONS = [1, 2] as const
export type FormatVersion = (typeof SUPPORTED_VERSIONS)[number]
export const PREFIX_LENGTH = 9
export const MAC_LENGTH = 32
export const KEY_LENGTH = 32
export const TAG_LENGTH = 16
export const FRAME_LENGTH = 8
export const CHUNK_SIZE = 64 * 1024
export const MAX_HEADER_LENGTH = 64 * 1024
export const MAX_PLAIN_BYTES = 2 * 1024 * 1024 * 1024

export const KDF_FLOOR = { m: 256 * 1024, t: 3, p: 1 } as const
export const KDF_CEILING = { m: 1024 * 1024, t: 64, p: 4 } as const
export const KDF_TARGET_MS = 2000
export const KDF_MAX_ITERATIONS = 12

export interface Labels {
  header: Bytes
  payload: Bytes
  recovery: Bytes
  wrapPassword: Bytes
  wrapRecovery: Bytes
}

function labels(version: FormatVersion): Labels {
  const prefix = `vtsk/v${version}/`
  return {
    header: utf8(`${prefix}header`),
    payload: utf8(`${prefix}payload`),
    recovery: utf8(`${prefix}recovery`),
    wrapPassword: utf8(`${prefix}wrap/password`),
    wrapRecovery: utf8(`${prefix}wrap/recovery`),
  }
}

export const LABELS: Record<FormatVersion, Labels> = { 1: labels(1), 2: labels(2) }

export const RECOVERY_DERIVE = {
  ec: utf8('vtsk/v2/recovery/p384'),
  kem: utf8('vtsk/v2/recovery/ml-kem-1024'),
} as const
