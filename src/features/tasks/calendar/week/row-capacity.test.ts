import { describe, expect, it } from 'vitest'
import { compactCapacity, rowCapacity, rowVariant } from './row-capacity'

describe('rowCapacity', () => {
  it('shows every card when they all fit in one line', () => {
    expect(rowCapacity(700, 3)).toBe(3)
    expect(rowCapacity(224, 1)).toBe(1)
  })

  it('keeps room for the overflow tile when they do not fit', () => {
    expect(rowCapacity(700, 4)).toBe(2)
    expect(rowCapacity(1000, 9)).toBe(3)
  })

  it('always shows at least one card', () => {
    expect(rowCapacity(250, 5)).toBe(1)
  })

  it('falls back to a compact count before the row is measured', () => {
    expect(rowCapacity(0, 8)).toBe(3)
    expect(rowCapacity(0, 2)).toBe(2)
  })
})

describe('compactCapacity', () => {
  it('shows up to three cards and folds the rest', () => {
    expect(compactCapacity(3)).toBe(3)
    expect(compactCapacity(4)).toBe(2)
    expect(compactCapacity(0)).toBe(0)
  })
})

describe('rowVariant', () => {
  it('uses full cards when the row is tall enough', () => {
    expect(rowVariant(82)).toBe('row')
    expect(rowVariant(120)).toBe('row')
  })

  it('drops the project line when the row gets shorter', () => {
    expect(rowVariant(81)).toBe('tight')
    expect(rowVariant(54)).toBe('tight')
  })

  it('falls back to one-line cards in the shortest rows', () => {
    expect(rowVariant(53)).toBe('line')
    expect(rowVariant(42)).toBe('line')
  })

  it('keeps full cards before the row is measured', () => {
    expect(rowVariant(0)).toBe('row')
  })
})
