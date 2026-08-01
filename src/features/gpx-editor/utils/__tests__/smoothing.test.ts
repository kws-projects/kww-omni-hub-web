import { describe, expect, it } from 'vitest'

import { movingAverage } from '../smoothing'

describe('movingAverage', () => {
  it('returns original data when windowSize <= 1', () => {
    const data = [1, 2, 3]
    expect(movingAverage(data, 1)).toBe(data)
    expect(movingAverage(data, 0)).toBe(data)
  })

  it('smooths values with a centered window', () => {
    const result = movingAverage([0, 10, 0], 3)
    expect(result).toHaveLength(3)
    expect(result[0]).toBeCloseTo(5)
    expect(result[1]).toBeCloseTo(10 / 3)
    expect(result[2]).toBeCloseTo(5)
  })

  it('handles edges with a partial window', () => {
    const result = movingAverage([2, 4, 6, 8], 3)
    expect(result[0]).toBeCloseTo(3)
    expect(result[1]).toBeCloseTo(4)
    expect(result[2]).toBeCloseTo(6)
    expect(result[3]).toBeCloseTo(7)
  })

  it('returns empty array for empty input', () => {
    expect(movingAverage([], 3)).toEqual([])
  })

  it('preserves length for any window size', () => {
    const data = [1, 2, 3, 4, 5, 6, 7]
    expect(movingAverage(data, 5)).toHaveLength(data.length)
  })
})
