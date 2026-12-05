import { describe, expect, it } from 'vitest'
import { addedOnSide, rangeBetween, toggled } from './selection-range'

describe('selection helpers', () => {
  it('selects every task between the anchor and the clicked one in either direction', () => {
    const order = ['a', 'b', 'c', 'd']
    expect(rangeBetween(order, 'b', 'd')).toEqual(['b', 'c', 'd'])
    expect(rangeBetween(order, 'd', 'a')).toEqual(['a', 'b', 'c', 'd'])
    expect(rangeBetween(order, 'x', 'c')).toEqual(['c'])
  })

  it('adds or removes a group of tasks without touching the rest', () => {
    const selected = new Set(['a', 'b'])
    expect([...toggled(selected, ['b', 'c'], true)]).toEqual(['a', 'b', 'c'])
    expect([...toggled(selected, ['a'], false)]).toEqual(['b'])
  })
})

describe('addedOnSide', () => {
  const trashed = new Set(['x', 'y'])

  it('drops live tasks when a deleted one is picked', () => {
    expect([...addedOnSide(new Set(['a', 'b']), ['x'], trashed, 'x')]).toStrictEqual(['x'])
  })

  it('drops deleted tasks when a live one is picked', () => {
    expect([...addedOnSide(new Set(['x']), ['a'], trashed, 'a')]).toStrictEqual(['a'])
  })

  it('keeps a range on the side of the clicked task', () => {
    expect([...addedOnSide(new Set(['a']), ['a', 'b', 'x'], trashed, 'b')]).toStrictEqual(['a', 'b'])
  })
})
