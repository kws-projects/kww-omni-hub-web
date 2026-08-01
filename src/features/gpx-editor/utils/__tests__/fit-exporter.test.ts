import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Activity } from '../../types/activity'
import { activityToFit } from '../fit-exporter'

const writeMesg = vi.fn()
const close = vi.fn(() => new Uint8Array([0x0e, 0x10, 0x43]))

vi.mock('@garmin/fitsdk', () => ({
  Encoder: class {
    writeMesg = writeMesg
    close = close
  },
}))

function createActivity(overrides?: Partial<Activity>): Activity {
  return {
    id: 'act-1',
    name: 'Ride',
    sourceFormat: 'fit',
    metadata: { startTime: Date.parse('2024-06-01T10:00:00Z') },
    tracks: [
      {
        id: 'trk-0',
        name: 'Track 1',
        segments: [
          {
            id: 'seg-0',
            points: [
              {
                timestamp: Date.parse('2024-06-01T10:00:00Z'),
                lat: 25.0,
                lon: 121.5,
                ele: 50,
                heartRate: 140,
                power: 180,
                cadence: 90,
                speed: 8,
                temperature: 24,
                distance: 100,
              },
              {
                timestamp: Date.parse('2024-06-01T10:00:05Z'),
                lat: 25.001,
                lon: 121.501,
                ele: 51,
              },
            ],
          },
        ],
      },
    ],
    ...overrides,
  }
}

describe('activityToFit', () => {
  beforeEach(() => {
    writeMesg.mockClear()
    close.mockClear()
  })

  it('writes fileId, start/stop events, and record messages then closes', () => {
    const bytes = activityToFit(createActivity())

    expect(writeMesg.mock.calls[0][0]).toMatchObject({
      mesgNum: 'fileId',
      type: 4,
      manufacturer: 1,
    })
    expect(writeMesg.mock.calls[1][0]).toMatchObject({
      mesgNum: 'event',
      event: 0,
      eventType: 0,
    })
    expect(writeMesg.mock.calls[2][0]).toMatchObject({
      mesgNum: 'record',
      heartRate: 140,
      power: 180,
      altitude: 50,
    })
    expect(writeMesg.mock.calls.at(-1)?.[0]).toMatchObject({
      mesgNum: 'event',
      event: 0,
      eventType: 4,
    })
    expect(close).toHaveBeenCalledOnce()
    expect(bytes).toEqual(new Uint8Array([0x0e, 0x10, 0x43]))
  })

  it('writes only the fileId message when there are no points', () => {
    activityToFit(
      createActivity({
        tracks: [
          {
            id: 'trk-0',
            name: 'Empty',
            segments: [{ id: 'seg-0', points: [] }],
          },
        ],
      })
    )

    expect(writeMesg).toHaveBeenCalledOnce()
    expect(writeMesg.mock.calls[0][0]).toMatchObject({ mesgNum: 'fileId' })
  })

  it('omits lat/lon fields when a point has no location', () => {
    activityToFit(
      createActivity({
        metadata: {},
        tracks: [
          {
            id: 'trk-0',
            name: 'Track',
            segments: [
              {
                id: 'seg-0',
                points: [{ timestamp: 0 }, { timestamp: 1000 }],
              },
            ],
          },
        ],
      })
    )

    const recordCalls = writeMesg.mock.calls
      .map(call => call[0] as Record<string, unknown>)
      .filter(mesg => mesg.mesgNum === 'record')

    expect(recordCalls).toHaveLength(2)
    expect(recordCalls[0]).not.toHaveProperty('positionLat')
    expect(recordCalls[0]).not.toHaveProperty('positionLong')
  })
})
