import { type SealOptions, sealVaultStream } from './seal'
import { verifySealed } from './verify'

export interface SealDestination {
  createWritable: () => Promise<WritableStream<Uint8Array>>
  getFile: () => Promise<Blob>
}

async function clear(destination: SealDestination): Promise<void> {
  const writable = await destination.createWritable()
  await writable.close()
}

async function writeSealed(destination: SealDestination, plain: Blob, options: SealOptions) {
  const sealed = await sealVaultStream(plain, options)
  const writable = await destination.createWritable()
  const writer = writable.getWriter()
  try {
    await writer.write(sealed.head)
  } catch (error) {
    await writer.abort(error)
    await sealed.body.cancel(error)
    throw error
  }
  writer.releaseLock()
  await sealed.body.pipeTo(writable)
  return sealed.check
}

export async function sealToFile(destination: SealDestination, plain: Blob, options: SealOptions): Promise<void> {
  const check = await writeSealed(destination, plain, options)
  options.onWritten?.()
  try {
    await verifySealed(await destination.getFile(), check)
  } catch (error) {
    await clear(destination)
    throw error
  }
}
