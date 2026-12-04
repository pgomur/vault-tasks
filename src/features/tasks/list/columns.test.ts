import { describe, expect, it } from 'vitest'
import { ALL_COLUMNS, visibleColumns } from './columns'

describe('table columns', () => {
  it('builds the grid template from the visible columns', () => {
    expect(visibleColumns(ALL_COLUMNS, false).template).toBe('32px 92px minmax(0,1fr) 112px 76px 112px 72px')
    expect(visibleColumns({ ...ALL_COLUMNS, key: false, priority: false }, false).template).toBe(
      '32px minmax(0,1fr) 112px 112px 72px',
    )
  })

  it('drops project and due date while the details panel is open', () => {
    const compact = visibleColumns(ALL_COLUMNS, true)
    expect(compact.project).toBe(false)
    expect(compact.due).toBe(false)
    expect(compact.template).toBe('32px 92px minmax(0,1fr) 112px 76px')
  })
})
