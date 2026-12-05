export function rangeBetween(order: readonly string[], from: string, to: string): string[] {
  const start = order.indexOf(from)
  const end = order.indexOf(to)
  if (start === -1 || end === -1) {
    return [to]
  }
  return order.slice(Math.min(start, end), Math.max(start, end) + 1)
}

export function toggled(selected: ReadonlySet<string>, ids: readonly string[], on: boolean): Set<string> {
  const next = new Set(selected)
  for (const id of ids) {
    if (on) {
      next.add(id)
    } else {
      next.delete(id)
    }
  }
  return next
}

export function addedOnSide(
  selected: ReadonlySet<string>,
  ids: readonly string[],
  trashed: ReadonlySet<string>,
  target: string,
): Set<string> {
  const side = trashed.has(target)
  const kept = [...selected].filter((id) => trashed.has(id) === side)
  return toggled(
    new Set(kept),
    ids.filter((id) => trashed.has(id) === side),
    true,
  )
}
