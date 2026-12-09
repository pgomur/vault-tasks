import type { Bytes } from './bytes'
import { streamDigest } from './digest'

export function gzipStream(plain: Blob): ReadableStream<Uint8Array> {
  return plain.stream().pipeThrough(new CompressionStream('gzip'))
}

async function countBytes(stream: ReadableStream<Uint8Array>): Promise<number> {
  let total = 0
  await stream.pipeTo(
    new WritableStream({
      write(chunk) {
        total += chunk.length
      },
    }),
  )
  return total
}

export function compressedLength(plain: Blob): Promise<number> {
  return countBytes(gzipStream(plain))
}

export async function measurePlain(plain: Blob): Promise<{ compressed: number; digest: Bytes }> {
  const [forSize, forDigest] = plain.stream().tee()
  const [compressed, digest] = await Promise.all([
    countBytes(forSize.pipeThrough(new CompressionStream('gzip'))),
    streamDigest(forDigest),
  ])
  return { compressed, digest }
}
