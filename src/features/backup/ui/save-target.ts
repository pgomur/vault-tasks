import { downloadBlob } from '@/lib/download'
import { VTSK_MIME } from '../vtsk/seal'

export interface SaveTarget {
  name: string
  file: FileSystemFileHandle | null
}

interface SavePickerOptions {
  suggestedName: string
  types: Array<{ description: string; accept: Record<string, string[]> }>
}

declare global {
  interface Window {
    showSaveFilePicker?: (options: SavePickerOptions) => Promise<FileSystemFileHandle>
  }
}

function downloadTarget(name: string): SaveTarget {
  return { name, file: null }
}

export function saveSealed(target: SaveTarget, sealed: Blob | null): void {
  if (sealed !== null) {
    downloadBlob(sealed, target.name)
  }
}

export async function pickSaveTarget(name: string): Promise<SaveTarget | null> {
  if (window.showSaveFilePicker === undefined) {
    return downloadTarget(name)
  }
  try {
    const handle = await window.showSaveFilePicker({
      suggestedName: name,
      types: [{ description: 'Vault Task backup', accept: { [VTSK_MIME]: ['.vtsk'] } }],
    })
    return { name: handle.name, file: handle }
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return null
    }
    return downloadTarget(name)
  }
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function backupFileName(now: Date): string {
  return `vault-tasks-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.vtsk`
}
