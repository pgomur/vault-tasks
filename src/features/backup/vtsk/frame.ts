import { type Bytes, concatBytes } from './bytes'
import { FRAME_LENGTH } from './constants'
import { VaultError } from './errors'

export function padme(length: number): number {
  if (length < 2) {
    return length
  }
  const exponent = Math.floor(Math.log2(length))
  const step = 2 ** (exponent - Math.floor(Math.log2(exponent)) - 1)
  return Math.ceil(length / step) * step
}

export function framedLength(compressed: number): number {
  return padme(FRAME_LENGTH + compressed)
}

const PADDING_CHUNK = 64 * 1024

function prefixFor(size: number): Bytes {
  const prefix = new Uint8Array(FRAME_LENGTH)
  new DataView(prefix.buffer).setBigUint64(0, BigInt(size))
  return prefix
}

function source(compressed: ReadableStream<Uint8Array>, size: number) {
  const reader = compressed.getReader()
  let seen = 0
  return {
    async read(): Promise<Uint8Array | null> {
      const { done, value } = await reader.read()
      if (done) {
        if (seen !== size) {
          throw new VaultError('corrupt')
        }
        return null
      }
      seen += value.length
      if (seen > size) {
        throw new VaultError('corrupt')
      }
      return value
    },
    cancel: (reason: unknown) => reader.cancel(reason),
  }
}

export function frame(compressed: ReadableStream<Uint8Array>, size: number): ReadableStream<Uint8Array> {
  const input = source(compressed, size)
  let padding = framedLength(size) - FRAME_LENGTH - size
  let started = false
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (!started) {
        started = true
        controller.enqueue(prefixFor(size))
        return
      }
      const chunk = await input.read()
      if (chunk !== null) {
        controller.enqueue(chunk)
      } else if (padding > 0) {
        const length = Math.min(padding, PADDING_CHUNK)
        padding -= length
        controller.enqueue(new Uint8Array(length))
      } else {
        controller.close()
      }
    },
    cancel(reason) {
      return input.cancel(reason)
    },
  })
}

class Unframer {
  private prefix: Bytes = new Uint8Array(0)
  private remaining = -1
  private declared = -1
  private total = 0

  take(data: Uint8Array): Bytes {
    this.total += data.length
    let rest = data
    if (this.remaining < 0) {
      const needed = FRAME_LENGTH - this.prefix.length
      this.prefix = concatBytes([this.prefix, rest.subarray(0, needed)])
      rest = rest.subarray(needed)
      if (this.prefix.length < FRAME_LENGTH) {
        return new Uint8Array(0)
      }
      this.declared = Number(new DataView(this.prefix.buffer).getBigUint64(0))
      this.remaining = this.declared
    }
    const body = rest.subarray(0, this.remaining)
    this.remaining -= body.length
    if (rest.subarray(body.length).some((byte) => byte !== 0)) {
      throw new VaultError('corrupt')
    }
    return new Uint8Array(body)
  }

  finish(): void {
    if (this.remaining !== 0 || this.total !== framedLength(this.declared)) {
      throw new VaultError('corrupt')
    }
  }
}

export function unframeStream(): TransformStream<Uint8Array, Bytes> {
  const unframer = new Unframer()
  return new TransformStream({
    transform(data, controller) {
      const body = unframer.take(data)
      if (body.length > 0) {
        controller.enqueue(body)
      }
    },
    flush() {
      unframer.finish()
    },
  })
}
