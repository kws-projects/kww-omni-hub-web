import { Encoder, Profile } from '@garmin/fitsdk'
import { describe, expect, it } from 'vitest'

import { parseFit } from '../fit-parser'

type FitMesg = Parameters<Encoder['writeMesg']>[0]

/**
 * Build a minimal valid FIT buffer in the test harness (not via activityToFit)
 * so parseFit can be exercised without depending on the exporter implementation.
 */
function createFitFixture(): ArrayBuffer {
  const encoder = new Encoder()
  const start = new Date('2024-06-01T10:00:00Z')

  const write = (mesg: Record<string, unknown>) =>
    encoder.writeMesg(mesg as unknown as FitMesg)

  write({
    mesgNum: Profile.MesgNum.FILE_ID,
    type: 'activity',
    manufacturer: 'development',
    product: 0,
    serialNumber: 0,
    timeCreated: start,
  })
  write({
    mesgNum: Profile.MesgNum.EVENT,
    timestamp: start,
    event: 'timer',
    eventType: 'start',
  })
  write({
    mesgNum: Profile.MesgNum.RECORD,
    timestamp: start,
    positionLat: Math.round(25 * (2 ** 31 / 180)),
    positionLong: Math.round(121.5 * (2 ** 31 / 180)),
    altitude: 50,
    heartRate: 140,
    cadence: 90,
    power: 180,
  })
  write({
    mesgNum: Profile.MesgNum.RECORD,
    timestamp: new Date(start.getTime() + 5000),
    positionLat: Math.round(25.001 * (2 ** 31 / 180)),
    positionLong: Math.round(121.501 * (2 ** 31 / 180)),
    altitude: 51,
    heartRate: 145,
  })
  write({
    mesgNum: Profile.MesgNum.EVENT,
    timestamp: new Date(start.getTime() + 5000),
    event: 'timer',
    eventType: 'stopAll',
  })

  const bytes = encoder.close()
  return bytes.buffer.slice(
    bytes.byteOffset,
    bytes.byteOffset + bytes.byteLength
  ) as ArrayBuffer
}

describe('parseFit', () => {
  it('parses a valid FIT buffer into an activity', () => {
    const activity = parseFit(createFitFixture(), 'morning-ride.fit')

    expect(activity.sourceFormat).toBe('fit')
    expect(activity.name).toBe('morning-ride')
    expect(activity.tracks).toHaveLength(1)
    expect(activity.tracks[0].segments[0].points.length).toBeGreaterThanOrEqual(
      2
    )

    const first = activity.tracks[0].segments[0].points[0]
    expect(first.lat).toBeCloseTo(25.0, 4)
    expect(first.lon).toBeCloseTo(121.5, 4)
    expect(first.heartRate).toBe(140)
  })

  it('rejects non-FIT buffers', () => {
    const buffer = new TextEncoder().encode('not a fit file').buffer
    expect(() => parseFit(buffer, 'bad.fit')).toThrow(/not a valid FIT file/i)
  })
})
