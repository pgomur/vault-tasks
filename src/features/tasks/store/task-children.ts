import type { Task } from '@/db/types'

export class ChildIndex {
  private readonly byParent = new Map<string, Set<string>>()

  private link(task: Task): void {
    if (task.parentId === null || task.deleted !== undefined) {
      return
    }
    const ids = this.byParent.get(task.parentId) ?? new Set<string>()
    ids.add(task.id)
    this.byParent.set(task.parentId, ids)
  }

  private unlink(task: Task): void {
    if (task.parentId === null) {
      return
    }
    const ids = this.byParent.get(task.parentId)
    ids?.delete(task.id)
    if (ids?.size === 0) {
      this.byParent.delete(task.parentId)
    }
  }

  replace(previous: Task | undefined, next: Task): void {
    if (previous !== undefined) {
      this.unlink(previous)
    }
    this.link(next)
  }

  reset(tasks: Iterable<Task>): void {
    this.byParent.clear()
    for (const task of tasks) {
      this.link(task)
    }
  }

  childrenOf(parentId: string, byId: ReadonlyMap<string, Task>): Task[] {
    const children: Task[] = []
    const parentTrashed = (byId.get(parentId)?.trashedAt ?? null) !== null
    for (const id of this.byParent.get(parentId) ?? []) {
      const child = byId.get(id)
      if (child !== undefined && (child.trashedAt === null || parentTrashed)) {
        children.push(child)
      }
    }
    return children.toSorted((a, b) => (a.order < b.order ? -1 : Number(a.order > b.order)))
  }
}
