import { describe, expect, it } from 'vitest'

import { lttbDownsample } from '../downsample'

describe('lttbDownsample', () => {
  const points = Array.from({ length: 100 }, (_, i) => ({
    x: i,
    y: Math.sin(i / 10) * 50 + i,
  }))

  it('returns original data when threshold >= length', () => {
    expect(
      lttbDownsample(
        points,
        100,
        p => p.x,
        p => p.y
      )
    ).toBe(points)
    expect(
      lttbDownsample(
        points,
        200,
        p => p.x,
        p => p.y
      )
    ).toBe(points)
  })

  it('returns original data when threshold <= 2', () => {
    expect(
      lttbDownsample(
        points,
        2,
        p => p.x,
        p => p.y
      )
    ).toBe(points)
    expect(
      lttbDownsample(
        points,
        1,
        p => p.x,
        p => p.y
      )
    ).toBe(points)
    expect(
      lttbDownsample(
        points,
        0,
        p => p.x,
        p => p.y
      )
    ).toBe(points)
  })

  it('returns original data when length <= 2', () => {
    const short = [
      { x: 0, y: 1 },
      { x: 1, y: 2 },
    ]
    expect(
      lttbDownsample(
        short,
        1,
        p => p.x,
        p => p.y
      )
    ).toBe(short)
  })

  it('reduces to the requested threshold while keeping endpoints', () => {
    const result = lttbDownsample(
      points,
      10,
      p => p.x,
      p => p.y
    )

    expect(result).toHaveLength(10)
    expect(result[0]).toEqual(points[0])
    expect(result[result.length - 1]).toEqual(points[points.length - 1])
  })

  it('preserves order of selected points', () => {
    const result = lttbDownsample(
      points,
      20,
      p => p.x,
      p => p.y
    )
    for (let i = 1; i < result.length; i++) {
      expect(result[i].x).toBeGreaterThan(result[i - 1].x)
    }
  })

  it('selects visually significant peaks over flat regions', () => {
    const data = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 2, y: 0 },
      { x: 3, y: 100 },
      { x: 4, y: 0 },
      { x: 5, y: 0 },
      { x: 6, y: 0 },
    ]
    const result = lttbDownsample(
      data,
      4,
      p => p.x,
      p => p.y
    )

    expect(result).toHaveLength(4)
    expect(result.some(p => p.y === 100)).toBe(true)
  })
})
