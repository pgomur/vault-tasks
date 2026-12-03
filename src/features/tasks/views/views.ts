import type { NewTask } from '@/db/tasks'
import type { Project, Task } from '@/db/types'
import type { Messages } from '@/i18n/en'
import { formatDueLong, formatLongDay, localDayRange } from '@/lib/dates'
import { type TaskIndex, dueKey, firstIndex, NO_DUE } from '@/features/tasks/store/task-index'
import { idMatchesKey, parseKeyQuery } from '@/features/tasks/keys/task-key'

export type View =
  | { kind: 'today' }
  | { kind: 'upcoming' }
  | { kind: 'all' }
  | { kind: 'completed' }
  | { kind: 'project'; projectId: string }
  | { kind: 'tag'; tag: string }
  | { kind: 'search'; query: string }

export type ViewMessages = Pick<Messages, 'views' | 'dates'>

export interface TaskGroup {
  id: string
  label: string
  tone: 'danger' | 'muted'
  tasks: readonly Task[]
}

export interface ViewModel {
  title: string
  subtitle: string
  groups: TaskGroup[]
  emptyText: string
  quickAdd: { placeholder: string; defaults: Omit<NewTask, 'title'> } | null
  tasks: readonly Task[]
}

type BaseModel = Omit<ViewModel, 'tasks'>

function group(id: string, label: string, tasks: readonly Task[], tone: TaskGroup['tone'] = 'muted'): TaskGroup {
  return { id, label, tone, tasks }
}

function nonEmpty(groups: TaskGroup[]): TaskGroup[] {
  return groups.filter((g) => g.tasks.length > 0)
}

function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replaceAll(/\p{Diacritic}/gu, '')
    .toLowerCase()
}

function doneBetween(done: readonly Task[], start: number, end: number): readonly Task[] {
  const from = firstIndex(done, (t) => (t.completedAt ?? 0) < end)
  const to = firstIndex(done, (t) => (t.completedAt ?? 0) < start)
  return done.slice(from, to)
}

function todayView(index: TaskIndex, today: string, m: ViewMessages): BaseModel {
  const todayStart = firstIndex(index.pending, (t) => dueKey(t) >= today)
  const todayEnd = firstIndex(index.pending, (t) => dueKey(t) > today)
  const overdue = index.pending.slice(0, todayStart)
  const dueToday = index.pending.slice(todayStart, todayEnd)
  const [start, end] = localDayRange(today)
  return {
    title: m.views.today,
    subtitle: m.views.todaySubtitle(formatLongDay(today, m.dates.locale), overdue.length + dueToday.length),
    groups: nonEmpty([
      group('overdue', m.views.overdue, overdue, 'danger'),
      group('today', m.views.today, dueToday),
      group('completed', m.views.completed, doneBetween(index.done, start, end)),
    ]),
    emptyText: m.views.emptyToday,
    quickAdd: { placeholder: m.views.addToToday, defaults: { dueDate: today } },
  }
}

function groupByDay(tasks: readonly Task[], today: string, m: ViewMessages): TaskGroup[] {
  const groups: TaskGroup[] = []
  let current: Task[] = []
  let day = ''
  for (const task of tasks) {
    const due = dueKey(task)
    if (due !== day) {
      current = []
      day = due
      groups.push(group(day, formatDueLong(day, today, m.dates), current))
    }
    current.push(task)
  }
  return groups
}

function upcomingView(index: TaskIndex, today: string, m: ViewMessages): BaseModel {
  const from = firstIndex(index.pending, (t) => dueKey(t) > today)
  const to = firstIndex(index.pending, (t) => dueKey(t) >= NO_DUE)
  const upcoming = index.pending.slice(from, to)
  return {
    title: m.views.upcoming,
    subtitle: m.views.taskCount(upcoming.length),
    groups: groupByDay(upcoming, today, m),
    emptyText: m.views.emptyUpcoming,
    quickAdd: null,
  }
}

function listView(
  title: string,
  lists: { pending: readonly Task[]; done: readonly Task[] },
  m: ViewMessages,
  extra: Partial<BaseModel>,
): BaseModel {
  return {
    title,
    subtitle: m.views.pendingCount(lists.pending.length),
    groups: nonEmpty([
      group('pending', m.views.pending, lists.pending),
      group('completed', m.views.completed, lists.done),
    ]),
    emptyText: m.views.emptyList,
    quickAdd: { placeholder: m.views.addTask, defaults: {} },
    ...extra,
  }
}

function filtered(index: TaskIndex, predicate: (task: Task) => boolean): { pending: Task[]; done: Task[] } {
  return { pending: index.pending.filter((t) => predicate(t)), done: index.done.filter((t) => predicate(t)) }
}

function projectView(index: TaskIndex, projects: Project[], projectId: string, m: ViewMessages): BaseModel {
  const project = projects.find((p) => p.id === projectId)
  const name = project?.name ?? m.views.projectFallback
  return listView(
    name,
    filtered(index, (t) => t.projectId === projectId),
    m,
    {
      quickAdd: { placeholder: m.views.addToProject(name), defaults: { projectId } },
    },
  )
}

function matchesSearch(task: Task, needle: string, keyHex: string | null): boolean {
  if (keyHex !== null && idMatchesKey(task.id, keyHex)) {
    return true
  }
  return normalize(task.title).includes(needle) || normalize(task.notes).includes(needle)
}

function searchView(index: TaskIndex, query: string, m: ViewMessages): BaseModel {
  const needle = normalize(query.trim())
  const keyHex = parseKeyQuery(query)
  const lists = filtered(index, (t) => needle !== '' && matchesSearch(t, needle, keyHex))
  return listView(m.views.searchTitle(query.trim()), lists, m, {
    subtitle: m.views.resultCount(lists.pending.length + lists.done.length),
    emptyText: needle === '' ? m.views.emptySearchPrompt : m.views.emptySearch,
    quickAdd: null,
  })
}

function tagView(index: TaskIndex, tag: string, m: ViewMessages): BaseModel {
  return listView(
    `#${tag}`,
    filtered(index, (t) => t.tags.includes(tag)),
    m,
    {
      quickAdd: { placeholder: m.views.addTask, defaults: { tags: [tag] } },
    },
  )
}

function buildBase(view: View, index: TaskIndex, projects: Project[], today: string, m: ViewMessages): BaseModel {
  if (view.kind === 'today') {
    return todayView(index, today, m)
  }
  if (view.kind === 'upcoming') {
    return upcomingView(index, today, m)
  }
  if (view.kind === 'all') {
    return listView(m.views.all, { pending: index.pending, done: [] }, m, {})
  }
  if (view.kind === 'completed') {
    return listView(m.views.completed, { pending: [], done: index.done }, m, {
      subtitle: m.views.taskCount(index.done.length),
      quickAdd: null,
    })
  }
  if (view.kind === 'project') {
    return projectView(index, projects, view.projectId, m)
  }
  if (view.kind === 'tag') {
    return tagView(index, view.tag, m)
  }
  return searchView(index, view.query, m)
}

export function buildView(
  view: View,
  index: TaskIndex,
  projects: Project[],
  today: string,
  m: ViewMessages,
): ViewModel {
  const base = buildBase(view, index, projects, today, m)
  const tasks = base.groups.length === 1 ? (base.groups[0]?.tasks ?? []) : base.groups.flatMap((g) => g.tasks)
  return { ...base, tasks }
}
