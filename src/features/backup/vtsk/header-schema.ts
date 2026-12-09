import '@/lib/zod-setup'
import { z } from 'zod/mini'

const base64 = (max: number) => z.string().check(z.maxLength(max), z.regex(/^[A-Za-z0-9+/]*={0,2}$/u))
const short = base64(512)
const count = z.number().check(z.int(), z.minimum(1), z.maximum(16_777_216))

const passwordSlot = z.object({
  kind: z.literal('password'),
  salt: short,
  m: count,
  t: count,
  p: count,
  wrap: short,
})

const recoverySlotV1 = z.object({
  kind: z.literal('recovery'),
  id: z.string().check(z.regex(/^[0-9a-f]{16}$/u)),
  epk: short,
  rpk: short,
  wrap: short,
})

const recoverySlotV2 = z.object({
  kind: z.literal('recovery'),
  epk: short,
  kem: base64(4096),
  wrap: short,
})

const common = { chunk: count, salt: short }

export const headerSchemaV1 = z.object({
  v: z.literal(1),
  ...common,
  created: z.number().check(z.int(), z.minimum(0)),
  keys: z.array(z.discriminatedUnion('kind', [passwordSlot, recoverySlotV1])).check(z.minLength(1), z.maxLength(8)),
})

export const headerSchemaV2 = z.object({
  v: z.literal(2),
  ...common,
  keys: z.array(z.discriminatedUnion('kind', [passwordSlot, recoverySlotV2])).check(z.minLength(1), z.maxLength(8)),
})

export type VaultHeaderV1 = z.infer<typeof headerSchemaV1>
export type VaultHeaderV2 = z.infer<typeof headerSchemaV2>
export type VaultHeader = VaultHeaderV1 | VaultHeaderV2
export type PasswordSlot = z.infer<typeof passwordSlot>
export type RecoverySlotV1 = z.infer<typeof recoverySlotV1>
export type RecoverySlotV2 = z.infer<typeof recoverySlotV2>
export type KeySlotV2 = VaultHeaderV2['keys'][number]
