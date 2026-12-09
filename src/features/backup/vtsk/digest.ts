import { createSHA256 } from 'hash-wasm'
import type { Bytes } from './bytes'

export async function streamDigest(stream: ReadableStream<Uint8Array>): Promise<Bytes> {
  const hasher = await createSHA256()
  hasher.init()
  await stream.pipeTo(
    new WritableStream({
      write(chunk) {
        hasher.update(chunk)
      },
    }),
  )
  return new Uint8Array(hasher.digest('binary'))
}
