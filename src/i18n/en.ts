import type { ColorName } from '@/db/projects'
import type { TaskStatus, TaskType } from '@/db/types'
import type { DateLabels } from '@/lib/dates'

function count(value: number, one: string, other: string): string {
  return `${value} ${value === 1 ? one : other}`
}

const dates: DateLabels = {
  locale: 'en-US',
  today: 'Today',
  yesterday: 'Yesterday',
  tomorrow: 'Tomorrow',
  overdue: (date) => `${date} · overdue`,
  justNow: 'just now',
}

const status: Record<TaskStatus, string> = {
  todo: 'To do',
  doing: 'In progress',
  review: 'In review',
  done: 'Done',
}

const types: Record<TaskType, string> = {
  task: 'Task',
  bug: 'Bug',
  improvement: 'Improvement',
}

const colors: Record<ColorName, string> = {
  blue: 'Blue',
  amber: 'Amber',
  purple: 'Purple',
  green: 'Green',
  pink: 'Pink',
  teal: 'Teal',
  red: 'Red',
  gray: 'Gray',
}

export const en = {
  dates,
  status,
  types,
  colors,
  common: {
    close: 'Close',
    cancel: 'Cancel',
  },
  nav: {
    sidebar: 'Sidebar',
    views: 'Views',
    today: 'Today',
    upcoming: 'Upcoming',
    all: 'All',
    completed: 'Completed',
    projects: 'Projects',
    newProject: 'New project',
    noProjects: 'No projects yet.',
    tags: 'Tags',
    settings: 'Settings',
    search: 'Search',
    searchTasks: 'Search tasks',
    openMenu: 'Open menu',
    menu: 'Menu',
    mainNavigation: 'Main navigation',
    backups: 'Backups',
  },
  theme: {
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
  },
  backup: {
    title: 'Last encrypted backup',
    never: 'Never exported',
    summary: (when: string, tasks: number): string => `${when} · ${count(tasks, 'task', 'tasks')}`,
    export: 'Export',
    import: 'Import',
  },
  views: {
    today: 'Today',
    upcoming: 'Upcoming',
    all: 'All',
    completed: 'Completed',
    projectFallback: 'Project',
    overdue: 'Overdue',
    pending: 'Pending',
    todaySubtitle: (day: string, pending: number): string => `${day} · ${count(pending, 'pending', 'pending')}`,
    pendingCount: (pending: number): string => count(pending, 'pending', 'pending'),
    taskCount: (tasks: number): string => count(tasks, 'task', 'tasks'),
    resultCount: (results: number): string => count(results, 'result', 'results'),
    searchTitle: (query: string): string => `Results for “${query}”`,
    emptyToday: 'Nothing due today.',
    emptyUpcoming: 'No tasks scheduled for the coming days.',
    emptyList: 'No tasks here.',
    emptySearchPrompt: 'Type something to search.',
    emptySearch: 'No tasks match your search.',
    addToToday: 'Add a task to Today…',
    addTask: 'Add a task…',
    addToProject: (project: string): string => `Add a task to ${project}…`,
  },
  list: {
    addTask: 'Add a task',
    view: 'View',
    list: 'List',
    board: 'Board',
    newTask: 'New task',
    key: 'Key',
    summary: 'Summary',
    status: 'Status',
    project: 'Project',
    due: 'Due',
    complete: (title: string): string => `Complete: ${title}`,
    reopen: (title: string): string => `Mark as pending: ${title}`,
    priority: (priority: number): string => `Priority ${priority}`,
  },
  priority: {
    none: 'None',
    noPriority: 'No priority',
  },
  detail: {
    region: 'Task details',
    close: 'Close details',
    title: 'Title',
    notes: 'Notes',
    notesPlaceholder: 'Add details, links or steps…',
    status: 'Status',
    type: 'Type',
    project: 'Project',
    noProject: 'No project',
    due: 'Due date',
    pickDate: 'Pick a date',
    clearDate: 'Clear date',
    priority: 'Priority',
    tags: 'Tags',
    created: 'Created',
    addTag: 'Add tag',
    addTagPlaceholder: 'Add…',
    removeTag: (tag: string): string => `Remove tag ${tag}`,
    modified: (when: string): string => `Modified ${when}`,
    delete: 'Delete',
    done: 'Done',
  },
  newTask: {
    title: 'New task',
    submit: 'Create task',
  },
  newProject: {
    title: 'New project',
    name: 'Name',
    color: 'Color',
    submit: 'Create project',
  },
  validation: {
    titleRequired: 'Enter a title',
    titleTooLong: 'Maximum 500 characters',
    nameRequired: 'Enter a name',
    nameTooLong: 'Maximum 60 characters',
  },
  pages: {
    backupsTitle: 'Backups',
    backupsBody:
      'Encrypted export to .vtsk files is not available yet. Until then, your data only lives in this browser.',
    goToImport: 'Go to import',
    importTitle: 'Import',
    importBody: 'Importing .vtsk files is not available yet.',
    settingsTitle: 'Settings',
    persistentStorage: 'Persistent storage',
    persistedYes: 'Yes',
    persistedNo: 'No. Install the app to protect your data.',
    device: 'Device',
    language: 'Language',
    languageAuto: 'Automatic (browser language)',
  },
}

export type Messages = typeof en
export type ValidationKey = keyof Messages['validation']
