import type { NewTask } from '@/db/tasks'
import type { Project, Task } from '@/db/types'
import type { Messages } from '@/i18n/en'
import { addDays, formatDueLong, formatLongDay } from '@/lib/dates'
import { type TaskIndex, dueKey, firstIndex, NO_DUE } from '@/features/tasks/store/task-index'
import { parseKeyQuery } from '@/features/tasks/keys/task-key'
import { matchesSearch, normalizeSearch } from '@/features/tasks/shared/search'

export type HomeSections = Readonly<Record<'overdue' | 'today' | 'undated' | 'upcoming', boolean>>

export const UPCOMING_DAYS = 7

export type View =
  | { kind: 'home'; sections: HomeSections }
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
  tasks: readonly Task[]
}

export interface ViewModel {
  title: string
  subtitle: string
  groups: TaskGroup[]
  emptyText: string
  newTask: Omit<NewTask, 'title'>
  tasks: readonly Task[]
}

type BaseModel = Omit<ViewModel, 'tasks'>

function group(id: string, label: string, tasks: readonly Task[]): TaskGroup {
  return { id, label, tasks }
}

function nonEmpty(groups: TaskGroup[]): TaskGroup[] {
  return groups.filter((g) => g.tasks.length > 0)
}

function homeGroups(index: TaskIndex, today: string, sections: HomeSections, m: ViewMessages): TaskGroup[] {
  const { pending } = index
  const todayStart = firstIndex(pending, (t) => dueKey(t) >= today)
  const todayEnd = firstIndex(pending, (t) => dueKey(t) > today)
  const lastUpcoming = addDays(today, UPCOMING_DAYS)
  const upcomingEnd = firstIndex(pending, (t) => dueKey(t) > lastUpcoming)
  const undatedStart = firstIndex(pending, (t) => dueKey(t) >= NO_DUE)
  const candidates = [
    { shown: sections.overdue, group: group('overdue', m.views.overdue, pending.slice(0, todayStart)) },
    { shown: sections.today, group: group('today', m.views.today, pending.slice(todayStart, todayEnd)) },
    { shown: sections.undated, group: group('undated', m.views.noDate, pending.slice(undatedStart)) },
    {
      shown: sections.upcoming,
      group: group('upcoming', m.views.nextDays(UPCOMING_DAYS), pending.slice(todayEnd, upcomingEnd)),
    },
  ]
  return nonEmpty(candidates.filter((candidate) => candidate.shown).map((candidate) => candidate.group))
}

function homeView(index: TaskIndex, today: string, sections: HomeSections, m: ViewMessages): BaseModel {
  const groups = homeGroups(index, today, sections, m)
  return {
    title: m.views.home,
    subtitle: formatLongDay(today, m.dates.locale),
    groups,
    emptyText: m.views.emptyToday,
    newTask: { dueDate: today },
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
    newTask: {},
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
    newTask: {},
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
      newTask: { projectId },
    },
  )
}

function searchView(index: TaskIndex, query: string, m: ViewMessages): BaseModel {
  const needle = normalizeSearch(query.trim())
  const keyHex = parseKeyQuery(query)
  const lists = filtered(index, (t) => needle !== '' && matchesSearch(t, needle, keyHex))
  return listView(m.views.searchTitle(query.trim()), lists, m, {
    subtitle: m.views.resultCount(lists.pending.length + lists.done.length),
    emptyText: needle === '' ? m.views.emptySearchPrompt : m.views.emptySearch,
  })
}

function tagView(index: TaskIndex, tag: string, m: ViewMessages): BaseModel {
  return listView(
    `#${tag}`,
    filtered(index, (t) => t.tags.includes(tag)),
    m,
    {
      newTask: { tags: [tag] },
    },
  )
}

function buildBase(view: View, index: TaskIndex, projects: Project[], today: string, m: ViewMessages): BaseModel {
  if (view.kind === 'home') {
    return homeView(index, today, view.sections, m)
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

export function viewKey(view: View): string {
  if (view.kind === 'project') {
    return `project:${view.projectId}`
  }
  if (view.kind === 'tag') {
    return `tag:${view.tag}`
  }
  if (view.kind === 'search') {
    return `search:${view.query}`
  }
  return view.kind
}
