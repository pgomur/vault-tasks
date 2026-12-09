import type { VaultErrorCode } from '../vtsk/errors'

export type VaultStep = 'key' | 'encrypt' | 'verify' | 'decrypt'

export interface VaultSecret {
  kind: 'password' | 'recovery'
  value: string
}

export interface SealRequest {
  id: number
  op: 'seal'
  plain: Blob
  password: string
  recoveryKey: RecoveryKeyTransfer | null
  target: FileSystemFileHandle | null
}

export interface RecoveryKeyTransfer {
  ec: ArrayBuffer
  kem: ArrayBuffer
}

export interface OpenRequest {
  id: number
  op: 'open'
  file: Blob
  secret: VaultSecret
}

export type WorkerRequest = SealRequest | OpenRequest

export type WorkerResponse =
  | { id: number; type: 'step'; step: VaultStep }
  | { id: number; type: 'done'; blob: Blob | null }
  | { id: number; type: 'error'; code: VaultErrorCode }
