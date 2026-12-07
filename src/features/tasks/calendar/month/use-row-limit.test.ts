import { describe, expect, it } from 'vitest'
import { rowLimit } from './use-row-limit'

describe('rowLimit', () => {
  it('fits as many task slots as the row height allows', () => {
    expect(rowLimit(520, 5)).toBe(2)
    expect(rowLimit(810, 5)).toBe(4)
    expect(rowLimit(810, 6)).toBe(3)
  })

  it('always keeps one slot for the overflow button', () => {
    expect(rowLimit(300, 6)).toBe(1)
  })

  it('falls back before the grid has been measured', () => {
    expect(rowLimit(0, 5)).toBe(3)
  })
})
