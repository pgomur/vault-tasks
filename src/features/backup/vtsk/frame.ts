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

export function frame(compressed: Blob): Blob {
  const prefix = new Uint8Array(FRAME_LENGTH)
  new DataView(prefix.buffer).setBigUint64(0, BigInt(compressed.size))
  const padding = framedLength(compressed.size) - FRAME_LENGTH - compressed.size
  return new Blob([prefix, compressed, new Uint8Array(padding)])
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
