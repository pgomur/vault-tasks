import { type Bytes, concatBytes } from './bytes'
import { CHUNK_SIZE, MAX_PLAIN_BYTES, TAG_LENGTH } from './constants'
import { VaultError } from './errors'

function nonce(counter: number, last: boolean): Bytes {
  const bytes = new Uint8Array(12)
  new DataView(bytes.buffer).setBigUint64(3, BigInt(counter))
  bytes[11] = last ? 1 : 0
  return bytes
}

class Chunker {
  private pending: Bytes = new Uint8Array(0)

  push(data: Uint8Array): void {
    this.pending = this.pending.length === 0 ? new Uint8Array(data) : concatBytes([this.pending, data])
  }

  takeWhileMore(size: number): Bytes[] {
    const chunks: Bytes[] = []
    while (this.pending.length > size) {
      chunks.push(this.pending.slice(0, size))
      this.pending = this.pending.subarray(size)
    }
    return chunks
  }

  rest(): Bytes {
    return this.pending
  }
}

export function encryptStream(key: CryptoKey): TransformStream<Uint8Array, Bytes> {
  const chunker = new Chunker()
  let counter = 0
  const seal = async (chunk: Bytes, index: number, last: boolean): Promise<Bytes> =>
    new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce(index, last) }, key, chunk))
  return new TransformStream({
    async transform(data, controller) {
      chunker.push(data)
      const chunks = chunker.takeWhileMore(CHUNK_SIZE)
      const first = counter
      counter += chunks.length
      for (const sealed of await Promise.all(chunks.map((chunk, index) => seal(chunk, first + index, false)))) {
        controller.enqueue(sealed)
      }
    },
    async flush(controller) {
      controller.enqueue(await seal(chunker.rest(), counter, true))
    },
  })
}

export function decryptStream(key: CryptoKey): TransformStream<Uint8Array, Bytes> {
  const chunker = new Chunker()
  const sealedSize = CHUNK_SIZE + TAG_LENGTH
  let counter = 0
  const open = async (chunk: Bytes, index: number, last: boolean): Promise<Bytes> => {
    try {
      return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: nonce(index, last) }, key, chunk))
    } catch {
      throw new VaultError('corrupt')
    }
  }
  return new TransformStream({
    async transform(data, controller) {
      chunker.push(data)
      const chunks = chunker.takeWhileMore(sealedSize)
      const first = counter
      counter += chunks.length
      for (const opened of await Promise.all(chunks.map((chunk, index) => open(chunk, first + index, false)))) {
        controller.enqueue(opened)
      }
    },
    async flush(controller) {
      const rest = chunker.rest()
      if (rest.length < TAG_LENGTH) {
        throw new VaultError('corrupt')
      }
      controller.enqueue(await open(rest, counter, true))
    },
  })
}

export function limitStream(max: number = MAX_PLAIN_BYTES): TransformStream<Uint8Array, Uint8Array> {
  let total = 0
  return new TransformStream({
    transform(data, controller) {
      total += data.length
      if (total > max) {
        throw new VaultError('too-large')
      }
      controller.enqueue(data)
    },
  })
}
