import { reloadWhenErasedElsewhere } from './erase-all'
import { expireImportUndo } from './undo-expiry'

export function startBackupHousekeeping(now: number): void {
  void expireImportUndo(now)
  reloadWhenErasedElsewhere()
}
