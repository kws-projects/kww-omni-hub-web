import { describe, expect, it } from 'vitest'

import type { Activity } from '../../types/activity'
import type { Selection } from '../../types/editor'
import {
  closeGap,
  mergeActivities,
  mergeTracks,
  splitAtSelection,
  trimSelection,
} from '../editing'

function createActivity(overrides?: Partial<Activity>): Activity {
  return {
    id: 'act-1',
    name: 'Test',
    sourceFormat: 'fit',
    metadata: { startTime: 1000, endTime: 5000 },
    tracks: [
      {
        id: 'trk-0',
        name: 'Track 1',
        segments: [
          {
            id: 'seg-0',
            points: [
              { timestamp: 1000, lat: 25.0, lon: 121.5, ele: 100 },
              { timestamp: 2000, lat: 25.001, lon: 121.501, ele: 102 },
              { timestamp: 3000, lat: 25.002, lon: 121.502, ele: 104 },
              { timestamp: 4000, lat: 25.003, lon: 121.503, ele: 106 },
              { timestamp: 5000, lat: 25.004, lon: 121.504, ele: 108 },
            ],
          },
        ],
      },
    ],
    ...overrides,
  }
}

describe('trimSelection', () => {
  it('removes points within the selected time range', () => {
    const activity = createActivity()
    const selection: Selection = {
      activityId: 'act-1',
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 1500, end: 3500 },
    }

    const result = trimSelection(activity, selection)
    const allPoints = result.tracks[0].segments.flatMap(s => s.points)

    expect(allPoints.find(p => p.timestamp === 2000)).toBeUndefined()
    expect(allPoints.find(p => p.timestamp === 3000)).toBeUndefined()
    expect(allPoints.find(p => p.timestamp === 1000)).toBeDefined()
    expect(allPoints.find(p => p.timestamp === 4000)).toBeDefined()
    expect(allPoints.find(p => p.timestamp === 5000)).toBeDefined()
  })

  it('splits segment into before and after segments', () => {
    const activity = createActivity()
    const selection: Selection = {
      activityId: 'act-1',
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 2500, end: 3500 },
    }

    const result = trimSelection(activity, selection)

    expect(result.tracks[0].segments).toHaveLength(2)
    expect(result.tracks[0].segments[0].points).toHaveLength(2)
    expect(result.tracks[0].segments[1].points).toHaveLength(2)
  })

  it('does not modify other tracks', () => {
    const activity = createActivity({
      tracks: [
        {
          id: 'trk-0',
          name: 'Track 0',
          segments: [
            {
              id: 'seg-0',
              points: [
                { timestamp: 1000, lat: 25, lon: 121 },
                { timestamp: 2000, lat: 25.001, lon: 121.001 },
              ],
            },
          ],
        },
        {
          id: 'trk-1',
          name: 'Track 1',
          segments: [
            {
              id: 'seg-1',
              points: [
                { timestamp: 3000, lat: 26, lon: 122 },
                { timestamp: 4000, lat: 26.001, lon: 122.001 },
              ],
            },
          ],
        },
      ],
    })

    const selection: Selection = {
      activityId: 'act-1',
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 500, end: 1500 },
    }

    const result = trimSelection(activity, selection)
    expect(result.tracks[1].segments[0].points).toHaveLength(2)
  })

  it('removes entire segment when all points are in selection', () => {
    const activity = createActivity()
    const selection: Selection = {
      activityId: 'act-1',
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 500, end: 5500 },
    }

    const result = trimSelection(activity, selection)
    expect(result.tracks[0].segments).toHaveLength(0)
  })
})

describe('splitAtSelection', () => {
  it('splits a segment into two at the selection start point', () => {
    const activity = createActivity()
    const selection: Selection = {
      activityId: 'act-1',
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 2500, end: 3000 },
    }

    const result = splitAtSelection(activity, selection)

    expect(result.tracks[0].segments).toHaveLength(2)
    const segA = result.tracks[0].segments[0]
    const segB = result.tracks[0].segments[1]

    // Points <= 2500 go to segment A
    expect(segA.points.every(p => p.timestamp <= 2500)).toBe(true)
    // Points > 2500 go to segment B
    expect(segB.points.every(p => p.timestamp > 2500)).toBe(true)
  })

  it('preserves all points (no data loss)', () => {
    const activity = createActivity()
    const selection: Selection = {
      activityId: 'act-1',
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 3000, end: 3500 },
    }

    const result = splitAtSelection(activity, selection)
    const totalPoints = result.tracks[0].segments.flatMap(s => s.points)
    expect(totalPoints).toHaveLength(5)
  })

  it('handles split at the beginning (all points go to segment B)', () => {
    const activity = createActivity()
    const selection: Selection = {
      activityId: 'act-1',
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 500, end: 1000 },
    }

    const result = splitAtSelection(activity, selection)
    // No points have timestamp <= 500, so only segment B exists
    expect(result.tracks[0].segments).toHaveLength(1)
    expect(result.tracks[0].segments[0].points).toHaveLength(5)
  })
})

describe('closeGap', () => {
  it('merges two segments and shifts timestamps to close gap', () => {
    const activity: Activity = {
      id: 'act-1',
      name: 'Test',
      sourceFormat: 'fit',
      metadata: {},
      tracks: [
        {
          id: 'trk-0',
          name: 'Track',
          segments: [
            {
              id: 'seg-a',
              points: [
                { timestamp: 1000, lat: 25, lon: 121 },
                { timestamp: 2000, lat: 25.001, lon: 121.001 },
              ],
            },
            {
              id: 'seg-b',
              points: [
                { timestamp: 5000, lat: 25.002, lon: 121.002 },
                { timestamp: 6000, lat: 25.003, lon: 121.003 },
              ],
            },
          ],
        },
      ],
    }

    const result = closeGap(activity, 'trk-0', 0)

    expect(result.tracks[0].segments).toHaveLength(1)
    const merged = result.tracks[0].segments[0]
    expect(merged.points).toHaveLength(4)

    // Gap was 5000 - 2000 = 3000ms; shifted timestamps should be consecutive
    expect(merged.points[2].timestamp).toBe(2000) // 5000 - 3000
    expect(merged.points[3].timestamp).toBe(3000) // 6000 - 3000
  })

  it('does nothing for invalid segment index', () => {
    const activity = createActivity()
    const result = closeGap(activity, 'trk-0', 5)
    expect(result).toEqual(activity)
  })

  it('does nothing when gap is 0 or negative', () => {
    const activity: Activity = {
      id: 'act-1',
      name: 'Test',
      sourceFormat: 'fit',
      metadata: {},
      tracks: [
        {
          id: 'trk-0',
          name: 'Track',
          segments: [
            {
              id: 'seg-a',
              points: [{ timestamp: 5000, lat: 25, lon: 121 }],
            },
            {
              id: 'seg-b',
              points: [{ timestamp: 3000, lat: 25.001, lon: 121.001 }],
            },
          ],
        },
      ],
    }

    const result = closeGap(activity, 'trk-0', 0)
    expect(result.tracks[0].segments).toHaveLength(2)
  })
})

describe('mergeActivities', () => {
  it('combines two activities into one sorted by start time', () => {
    const actA: Activity = {
      id: 'a',
      name: 'Run A',
      sourceFormat: 'fit',
      metadata: { startTime: 1000 },
      tracks: [
        {
          id: 'trk-a',
          name: 'Track A',
          segments: [
            {
              id: 'seg-a',
              points: [
                { timestamp: 1000, lat: 25, lon: 121 },
                { timestamp: 2000, lat: 25.001, lon: 121.001 },
              ],
            },
          ],
        },
      ],
    }

    const actB: Activity = {
      id: 'b',
      name: 'Run B',
      sourceFormat: 'fit',
      metadata: { startTime: 5000 },
      tracks: [
        {
          id: 'trk-b',
          name: 'Track B',
          segments: [
            {
              id: 'seg-b',
              points: [
                { timestamp: 5000, lat: 26, lon: 122 },
                { timestamp: 6000, lat: 26.001, lon: 122.001 },
              ],
            },
          ],
        },
      ],
    }

    const result = mergeActivities([actB, actA])

    expect(result.name).toBe('Run A + Run B')
    expect(result.tracks).toHaveLength(1)
    expect(result.tracks[0].segments).toHaveLength(2)

    const allPoints = result.tracks[0].segments.flatMap(s => s.points)
    expect(allPoints).toHaveLength(4)
    // Timestamps should be sequential
    for (let i = 1; i < allPoints.length; i++) {
      expect(allPoints[i].timestamp).toBeGreaterThan(allPoints[i - 1].timestamp)
    }
  })

  it('throws when given empty array', () => {
    expect(() => mergeActivities([])).toThrow('No activities to merge')
  })

  it('returns the single activity unchanged when given one', () => {
    const act = createActivity()
    const result = mergeActivities([act])
    expect(result).toBe(act)
  })
})

describe('mergeTracks', () => {
  it('combines specified tracks into one', () => {
    const activity: Activity = {
      id: 'act-1',
      name: 'Test',
      sourceFormat: 'gpx',
      metadata: {},
      tracks: [
        {
          id: 'trk-0',
          name: 'Track 0',
          segments: [
            { id: 'seg-0', points: [{ timestamp: 1000, lat: 25, lon: 121 }] },
          ],
        },
        {
          id: 'trk-1',
          name: 'Track 1',
          segments: [
            { id: 'seg-1', points: [{ timestamp: 2000, lat: 26, lon: 122 }] },
          ],
        },
        {
          id: 'trk-2',
          name: 'Track 2',
          segments: [
            { id: 'seg-2', points: [{ timestamp: 3000, lat: 27, lon: 123 }] },
          ],
        },
      ],
    }

    const result = mergeTracks(activity, ['trk-0', 'trk-1'])

    expect(result.tracks).toHaveLength(2)
    expect(result.tracks[0].name).toBe('Track 0 + Track 1')
    expect(result.tracks[0].segments).toHaveLength(2)
    expect(result.tracks[1].id).toBe('trk-2')
  })

  it('returns unchanged activity when less than 2 track IDs provided', () => {
    const activity = createActivity()
    const result = mergeTracks(activity, ['trk-0'])
    expect(result).toBe(activity)
  })

  it('returns unchanged activity when track IDs dont match', () => {
    const activity = createActivity()
    const result = mergeTracks(activity, ['nonexistent-1', 'nonexistent-2'])
    expect(result).toBe(activity)
  })
})
