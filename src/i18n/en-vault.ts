import type { ProjectField, TaskField } from '@/db/types'
import type { VaultErrorCode } from '@/features/backup/vtsk/errors'

function plural(value: number, one: string, other: string): string {
  return `${value} ${value === 1 ? one : other}`
}

interface Totals {
  tasks: number
  projects: number
  attachments: number
}

const summary = (totals: Totals): string =>
  [
    plural(totals.tasks, 'task', 'tasks'),
    plural(totals.projects, 'project', 'projects'),
    plural(totals.attachments, 'file', 'files'),
  ].join(' · ')

const errors: Record<VaultErrorCode, string> = {
  'not-vtsk': 'This is not a Vault Task backup.',
  unsupported: 'This backup was made with a newer version of Vault Task.',
  'wrong-secret': 'That password or recovery key does not open this backup.',
  corrupt: 'The file is damaged or was modified.',
  'too-large': 'The backup is too large to open here.',
}

export const vaultEn = {
  summary,
  errors,
  steps: {
    key: 'Preparing the key…',
    encrypt: 'Encrypting…',
    verify: 'Verifying the copy…',
    decrypt: 'Decrypting…',
    save: 'Saving…',
    apply: 'Importing…',
  },
  password: 'Password',
  confirm: 'Repeat password',
  show: 'Show password',
  hide: 'Hide password',
  suggest: 'Suggest a passphrase',
  copy: 'Copy',
  copied: 'Copied',
  strength: ['Very weak', 'Weak', 'Fair', 'Strong', 'Very strong'],
  strengthLabel: (label: string): string => `Strength: ${label}`,
  tooShort: 'Use at least 8 characters',
  tooWeak: 'Too easy to guess. Add more words or use the suggestion.',
  mismatch: 'The passwords do not match',
  continue: 'Continue',
  close: 'Close',
  retry: 'Try again',
  back: 'Back',
  exportTitle: 'Export backup',
  exportBody: 'The password encrypts the copy and is never stored. Use one you will remember.',
  exportAction: 'Export',
  includedTitle: 'Included in the backup',
  rowTasks: 'Tasks',
  tasksValue: (tasks: number, subtasks: number): string =>
    subtasks === 0 ? `${tasks}` : `${tasks} · ${plural(subtasks, 'subtask', 'subtasks')}`,
  rowTrash: 'In the trash',
  rowProjects: 'Projects',
  projectsValue: (projects: number, archived: number): string =>
    archived === 0 ? `${projects}` : `${projects} · ${archived} archived`,
  rowFiles: 'Attached files',
  filesValue: (files: number, size: string): string => (files === 0 ? '0' : `${files} · ${size}`),
  rowSize: 'Approximate size',
  measuring: 'Calculating…',
  includedNote: 'The backup is always complete. App settings (theme, language, views and home) are not included.',
  recoveryTitle: 'Save your recovery key',
  recoveryBody:
    'If you forget the password, this key opens every backup you make from now on. Keep it offline, somewhere safe. It is shown only this once.',
  recoveryDownload: 'Download .txt',
  recoverySaved: 'I have saved my recovery key',
  recoveryFile: (code: string, date: string): string =>
    `Vault Task recovery key\n\n${code}\n\nCreated ${date}. It opens your .vtsk backups if you forget their password.\nKeep it private and offline.\n`,
  exportDoneTitle: 'Backup saved',
  exportDoneBody: (name: string): string => `${name} was verified and saved.`,
  exportFailed: 'Could not export',
  importTitle: 'Import backup',
  importBody: 'Choose a .vtsk file made with Vault Task.',
  chooseFile: 'Choose file',
  backupFrom: (date: string): string => `Backup from ${date}`,
  useRecovery: 'Use recovery key',
  usePassword: 'Use password',
  recoveryKey: 'Recovery key',
  noRecoverySlot: 'This backup has no recovery key.',
  unlock: 'Unlock',
  contains: (totals: Totals): string => `The backup contains ${summary(totals)}.`,
  merge: 'Combine with my data',
  mergeHint: (added: number, updated: number): string =>
    `${plural(added, 'new task', 'new tasks')} and ${plural(updated, 'change', 'changes')}. Nothing of yours is lost: the latest edit of each field wins.`,
  replace: 'Replace my data',
  replaceHint: (totals: Totals): string => `Your current data (${summary(totals)}) is replaced by the backup.`,
  changes: {
    tasksAdded: 'New tasks',
    tasksUpdated: 'Tasks that change',
    tasksRemoved: 'Tasks that are removed',
    projectsAdded: 'New projects',
    projectsUpdated: 'Projects that change',
    projectsRemoved: 'Projects that are removed',
    filesAdded: 'New files',
    filesRemoved: 'Files that are removed',
  },
  noChanges: 'Nothing changes: your data already has everything in this backup.',
  more: (count: number): string => `and ${count} more`,
  fieldNames: {
    projectId: 'project',
    type: 'type',
    title: 'title',
    notes: 'notes',
    status: 'status',
    completedAt: 'completed',
    dueDate: 'due date',
    priority: 'priority',
    tags: 'tags',
    order: 'position',
    parentId: 'parent task',
    trashedAt: 'trash',
    name: 'name',
    color: 'color',
    archivedAt: 'archived',
  } satisfies Record<TaskField | ProjectField, string>,
  undoNote: 'You can undo the import from Backups.',
  importAction: 'Import',
  importDoneTitle: 'Backup imported',
  importDoneBody: 'Your data is up to date.',
  importFailed: 'Could not import',
  keyCardTitle: 'Recovery key',
  keyOutdated:
    'Your current key belongs to an older backup format and only opens the backups made with it. A new one is created with your next backup.',
  keyNone: 'It is created with your first backup.',
  keyCreated: (date: string): string => `Created ${date}.`,
  keyRenew: 'Create another key',
  keyRenewBody:
    'It is shown only once and is not stored in this browser. If you lose it or someone has seen it, create another one.',
  renewTitle: 'Create a new recovery key?',
  renewBody:
    'The new key only opens backups you make from now on. Older backups keep opening with their password or the old key, so keep it as long as you have them. It is best to export a new backup afterwards.',
  renewCreate: 'Create key',
  renewShowTitle: 'Save your new recovery key',
  renewSave: 'Save key',
  renewDoneTitle: 'New recovery key saved',
  renewDoneBody: 'Backups you export from now on include it. Export one now so your latest data opens with it.',
  renewFailed: 'Could not create the key. Try again.',
  exportNow: 'Export now',
  security: {
    title: 'How your backups are protected',
    hint: 'All encryption happens in this browser. Nothing leaves your device.',
    cipher: 'Encryption',
    cipherBody: 'AES-256-GCM with a different random key for every backup. Any change to the file is detected.',
    password: 'Password',
    passwordBody:
      'Argon2id with 256 MiB of memory and about two seconds per attempt, to slow down guessing. It is never stored.',
    recovery: 'Recovery key',
    recoveryBody:
      'Hybrid P-384 + ML-KEM-1024, ready for quantum computers. Only its public part is kept in this browser.',
    privacy: 'Privacy',
    privacyBody: 'Without the password nobody can tell the date, who it belongs to or the exact size of its content.',
    check: 'Verification',
    checkBody: 'Every backup is opened and checked right after it is created. If the check fails, it is discarded.',
    note: 'If you lose both the password and the recovery key, the backup cannot be opened in any way.',
  },
  erase: {
    title: 'Erase all data',
    hint: 'Removes every task, project, file and setting from this browser. It cannot be undone.',
    action: 'Erase everything',
    confirmTitle: 'Erase all data?',
    confirmBody: (contents: string): string =>
      `This browser will lose ${contents} and every setting. It cannot be undone. To keep them, export a backup first.`,
    word: 'ERASE',
    typeToConfirm: (word: string): string => `Type ${word} to confirm`,
    erasing: 'Erasing…',
  },
  undoTitle: 'Last import',
  undoBody: (date: string, until: string): string =>
    `Imported ${date}. You can go back to your data as it was before until ${until}.`,
  undoConfirmTitle: 'Undo the import?',
  undoConfirmBody: (changes: number): string =>
    `You made ${plural(changes, 'change', 'changes')} after importing. Undoing also loses ${changes === 1 ? 'it' : 'them'}.`,
  undo: 'Undo import',
  discard: 'Discard',
  undoDone: 'Import undone',
}
