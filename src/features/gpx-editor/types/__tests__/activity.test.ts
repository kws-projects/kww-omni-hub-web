import { describe, expect, it } from 'vitest'

import type { Activity } from '../activity'
import { activityHasLocation, pointHasLocation } from '../activity'

describe('pointHasLocation', () => {
  it('returns true for finite lat/lon', () => {
    expect(pointHasLocation({ timestamp: 0, lat: 25, lon: 121 })).toBe(true)
  })

  it('returns false when lat or lon is missing', () => {
    expect(pointHasLocation({ timestamp: 0, lat: 25 })).toBe(false)
    expect(pointHasLocation({ timestamp: 0, lon: 121 })).toBe(false)
    expect(pointHasLocation({ timestamp: 0 })).toBe(false)
  })

  it('returns false for non-finite coordinates', () => {
    expect(pointHasLocation({ timestamp: 0, lat: Number.NaN, lon: 121 })).toBe(
      false
    )
    expect(
      pointHasLocation({ timestamp: 0, lat: 25, lon: Number.POSITIVE_INFINITY })
    ).toBe(false)
  })
})

describe('activityHasLocation', () => {
  const base: Activity = {
    id: 'a1',
    name: 'Test',
    sourceFormat: 'gpx',
    metadata: {},
    tracks: [],
  }

  it('returns false when no tracks have locations', () => {
    expect(
      activityHasLocation({
        ...base,
        tracks: [
          {
            id: 't1',
            name: 'T',
            segments: [{ id: 's1', points: [{ timestamp: 1 }] }],
          },
        ],
      })
    ).toBe(false)
  })

  it('returns true when any point has a location', () => {
    expect(
      activityHasLocation({
        ...base,
        tracks: [
          {
            id: 't1',
            name: 'T',
            segments: [
              {
                id: 's1',
                points: [{ timestamp: 1 }, { timestamp: 2, lat: 1, lon: 2 }],
              },
            ],
          },
        ],
      })
    ).toBe(true)
  })
})
