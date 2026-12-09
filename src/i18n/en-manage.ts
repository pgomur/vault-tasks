export const trashEn = {
  title: 'Deleted task',
  deleted: 'Deleted',
  deletedOn: (date: string): string => `Deleted on ${date}`,
  erasedOn: (date: string): string => `Erased on ${date}`,
  restore: 'Restore',
  purge: 'Erase',
  purgeTitle: 'Delete this task forever?',
  purgeBody: (key: string): string =>
    `${key}, its subtasks and its files will be erased for good. This cannot be undone.`,
  empty: 'Empty',
  emptyTitle: 'Empty deleted tasks?',
  emptyBody: (total: number): string =>
    `${total} deleted ${total === 1 ? 'task' : 'tasks'}, with their subtasks and files, will be erased for good. This cannot be undone.`,
  autoPurge: 'Erased automatically after 30 days',
  left: (days: number): string => {
    if (days === 0) {
      return 'Erased today'
    }
    return days === 1 ? 'Erased tomorrow' : `Erased in ${days} days`
  },
  leftShort: (days: number): string => {
    if (days === 0) {
      return 'Today'
    }
    return days === 1 ? '1 day' : `${days} days`
  },
  cancel: 'Cancel',
}

export const projectsEn = {
  title: 'Projects',
  active: 'Active',
  archived: 'Archived',
  empty: 'No projects yet. Create one to group your tasks.',
  counts: (pending: number, done: number): string => `${pending} pending · ${done} done`,
  actionsFor: (name: string): string => `Actions for ${name}`,
  dragHandle: (name: string): string => `Move ${name}`,
  edit: 'Edit',
  moveUp: 'Move up',
  moveDown: 'Move down',
  archive: 'Archive',
  unarchive: 'Unarchive',
  remove: 'Delete',
  editTitle: 'Edit project',
  save: 'Save',
  removeTitle: (name: string): string => `Delete “${name}”?`,
  removeBody: (total: number): string =>
    total === 0
      ? 'The project has no tasks. This cannot be undone.'
      : `The project has ${total} ${total === 1 ? 'task' : 'tasks'}. What should happen to ${total === 1 ? 'it' : 'them'}?`,
  keepTasks: (total: number): string => (total === 1 ? 'Keep it without a project' : 'Keep them without a project'),
  trashTasks: (total: number): string => (total === 1 ? 'Move it to Deleted' : 'Move them to Deleted'),
  trashHint: (total: number): string =>
    total === 1 ? 'You can restore it from All for 30 days.' : 'You can restore them from All for 30 days.',
  unassignNote: (total: number): string =>
    total === 1
      ? 'Either way, the task leaves this project: if you restore it from Deleted, it comes back without a project.'
      : 'Either way, the tasks leave this project: if you restore any from Deleted, it comes back without a project.',
  confirmRemove: 'Delete project',
  archivedHint: 'Archived projects are hidden from the menu and filters. Their tasks stay where they are.',
}

export const selectionEn = {
  select: (title: string): string => `Select ${title}`,
  selectGroup: (group: string): string => `Select all in ${group}`,
  count: (total: number): string => `${total} selected`,
  bar: 'Actions for the selected tasks',
  status: 'Status',
  type: 'Type',
  priority: 'Priority',
  project: 'Project',
  date: 'Date',
  clearDate: 'Remove date',
  trash: 'Delete',
  restore: 'Restore',
  erase: 'Erase',
  eraseTitle: (total: number): string => `Erase ${total} ${total === 1 ? 'task' : 'tasks'} forever?`,
  eraseBody: 'They will be erased with their subtasks and files. This cannot be undone.',
  close: 'Clear selection',
  start: 'Select',
  stop: 'Cancel',
  subtaskProject: 'Subtasks keep the project of their parent.',
}

export const storageEn = {
  title: 'Data in this browser',
  hint: 'Everything is stored only in this browser.',
  storageUsed: 'Space used',
  storageOf: (used: string, quota: string): string => `${used} of ${quota}`,
  storageUnknown: 'Not available in this browser',
  quotaNote:
    'Includes the app itself, saved for offline use, and your data. The total is reported by the browser and may not be real: Chrome always shows what is used plus 10 GB.',
}

export const appEn = {
  updateReady: 'A new version of Vault Task is ready.',
  update: 'Update',
  later: 'Later',
  errorTitle: 'Something went wrong',
  errorBody:
    'The app could not load this screen. Your data is still in this browser. Reload to try again; if it keeps failing, the browser may be blocking local storage (for example in strict private mode or with no free space).',
  reload: 'Reload',
}
