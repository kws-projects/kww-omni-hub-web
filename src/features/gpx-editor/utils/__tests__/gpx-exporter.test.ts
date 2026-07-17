import { describe, expect, it } from 'vitest'

import type { Activity } from '../../types/activity'
import { activityToGpx } from '../gpx-exporter'
import { parseGpx } from '../gpx-parser'

function createActivity(overrides?: Partial<Activity>): Activity {
  return {
    id: 'act-1',
    name: 'Morning Run',
    sourceFormat: 'gpx',
    metadata: { startTime: Date.parse('2024-01-01T08:00:00Z') },
    tracks: [
      {
        id: 'trk-0',
        name: 'Track 1',
        segments: [
          {
            id: 'seg-0',
            points: [
              {
                timestamp: Date.parse('2024-01-01T08:00:00Z'),
                lat: 25.033,
                lon: 121.565,
                ele: 10.5,
                heartRate: 150,
                cadence: 85,
                power: 200,
                temperature: 22,
              },
              {
                timestamp: Date.parse('2024-01-01T08:00:10Z'),
                lat: 25.034,
                lon: 121.566,
                ele: 12,
              },
            ],
          },
        ],
      },
    ],
    ...overrides,
  }
}

describe('activityToGpx', () => {
  it('produces valid GPX XML with metadata and track points', () => {
    const xml = activityToGpx(createActivity())

    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>')
    expect(xml).toContain('<gpx version="1.1"')
    expect(xml).toContain('<name>Morning Run</name>')
    expect(xml).toContain('lat="25.033"')
    expect(xml).toContain('lon="121.565"')
    expect(xml).toContain('<ele>10.5</ele>')
    expect(xml).toContain('<gpxtpx:hr>150</gpxtpx:hr>')
    expect(xml).toContain('<gpxtpx:cad>85</gpxtpx:cad>')
    expect(xml).toContain('<gpxtpx:atemp>22</gpxtpx:atemp>')
    expect(xml).toContain('<power>200</power>')
  })

  it('escapes XML special characters in names', () => {
    const xml = activityToGpx(createActivity({ name: `A&B <C> "D" 'E'` }))
    expect(xml).toContain('A&amp;B &lt;C&gt; &quot;D&quot; &apos;E&apos;')
  })

  it('omits elevation and extensions when absent', () => {
    const activity = createActivity({
      tracks: [
        {
          id: 'trk-0',
          name: 'Track',
          segments: [
            {
              id: 'seg-0',
              points: [{ timestamp: 1000, lat: 1, lon: 2 }],
            },
          ],
        },
      ],
    })
    const xml = activityToGpx(activity)

    expect(xml).not.toContain('<ele>')
    expect(xml).not.toContain('<extensions>')
  })

  it('omits time when timestamp is zero', () => {
    const activity = createActivity({
      tracks: [
        {
          id: 'trk-0',
          name: 'Track',
          segments: [
            {
              id: 'seg-0',
              points: [{ timestamp: 0, lat: 1, lon: 2, ele: 5 }],
            },
          ],
        },
      ],
    })
    const xml = activityToGpx(activity)
    const trackPointSection = xml.slice(xml.indexOf('<trkpt'))
    expect(trackPointSection).not.toContain('<time>')
  })

  it('defaults missing lat/lon to 0', () => {
    const activity = createActivity({
      tracks: [
        {
          id: 'trk-0',
          name: 'Track',
          segments: [
            {
              id: 'seg-0',
              points: [{ timestamp: 1000 }],
            },
          ],
        },
      ],
    })
    const xml = activityToGpx(activity)
    expect(xml).toContain('lat="0"')
    expect(xml).toContain('lon="0"')
  })

  it('round-trips through the GPX parser', () => {
    const original = createActivity()
    const xml = activityToGpx(original)
    const parsed = parseGpx(xml, 'roundtrip.gpx')

    expect(parsed.name).toBe(original.name)
    expect(parsed.tracks).toHaveLength(1)
    expect(parsed.tracks[0].segments[0].points).toHaveLength(2)
    expect(parsed.tracks[0].segments[0].points[0].lat).toBeCloseTo(25.033)
    expect(parsed.tracks[0].segments[0].points[0].lon).toBeCloseTo(121.565)
  })

  it('uses current time when metadata startTime is missing', () => {
    const before = Date.now()
    const xml = activityToGpx(createActivity({ metadata: {} }))
    const after = Date.now()

    const match = xml.match(/<metadata>[\s\S]*?<time>([^<]+)<\/time>/)
    expect(match).not.toBeNull()
    const exported = Date.parse(match![1])
    expect(exported).toBeGreaterThanOrEqual(before - 1000)
    expect(exported).toBeLessThanOrEqual(after + 1000)
  })
})
