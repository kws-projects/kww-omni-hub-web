import { describe, expect, it } from 'vitest'

import { parseGpx } from '../gpx-parser'

const MINIMAL_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test">
  <metadata><name>Test Route</name></metadata>
  <trk>
    <name>Morning Run</name>
    <trkseg>
      <trkpt lat="25.033" lon="121.565">
        <ele>10</ele>
        <time>2024-01-01T08:00:00Z</time>
      </trkpt>
      <trkpt lat="25.034" lon="121.566">
        <ele>12</ele>
        <time>2024-01-01T08:00:10Z</time>
      </trkpt>
      <trkpt lat="25.036" lon="121.568">
        <ele>15</ele>
        <time>2024-01-01T08:00:20Z</time>
      </trkpt>
    </trkseg>
  </trk>
</gpx>`

const GPX_WITH_EXTENSIONS = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test">
  <trk>
    <trkseg>
      <trkpt lat="25.033" lon="121.565">
        <ele>10</ele>
        <time>2024-01-01T08:00:00Z</time>
        <extensions>
          <hr>150</hr>
          <cad>85</cad>
          <power>200</power>
          <atemp>22.5</atemp>
        </extensions>
      </trkpt>
      <trkpt lat="25.034" lon="121.566">
        <ele>12</ele>
        <time>2024-01-01T08:00:10Z</time>
        <extensions>
          <hr>155</hr>
          <cad>87</cad>
          <power>210</power>
          <atemp>22.8</atemp>
        </extensions>
      </trkpt>
    </trkseg>
  </trk>
</gpx>`

const GPX_MULTI_TRACK = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1">
  <trk>
    <name>Track A</name>
    <trkseg>
      <trkpt lat="25.0" lon="121.5">
        <time>2024-01-01T08:00:00Z</time>
      </trkpt>
      <trkpt lat="25.001" lon="121.501">
        <time>2024-01-01T08:00:10Z</time>
      </trkpt>
    </trkseg>
  </trk>
  <trk>
    <name>Track B</name>
    <trkseg>
      <trkpt lat="26.0" lon="122.0">
        <time>2024-01-01T09:00:00Z</time>
      </trkpt>
      <trkpt lat="26.001" lon="122.001">
        <time>2024-01-01T09:00:10Z</time>
      </trkpt>
    </trkseg>
  </trk>
</gpx>`

describe('parseGpx', () => {
  it('parses a minimal GPX file correctly', () => {
    const activity = parseGpx(MINIMAL_GPX, 'test.gpx')

    expect(activity.name).toBe('Test Route')
    expect(activity.sourceFormat).toBe('gpx')
    expect(activity.tracks).toHaveLength(1)
    expect(activity.tracks[0].name).toBe('Morning Run')
    expect(activity.tracks[0].segments).toHaveLength(1)
    expect(activity.tracks[0].segments[0].points).toHaveLength(3)
  })

  it('extracts lat/lon/ele/timestamp from track points', () => {
    const activity = parseGpx(MINIMAL_GPX, 'test.gpx')
    const points = activity.tracks[0].segments[0].points

    expect(points[0].lat).toBe(25.033)
    expect(points[0].lon).toBe(121.565)
    expect(points[0].ele).toBe(10)
    expect(points[0].timestamp).toBe(new Date('2024-01-01T08:00:00Z').getTime())
  })

  it('enriches points with distance and speed via Haversine', () => {
    const activity = parseGpx(MINIMAL_GPX, 'test.gpx')
    const points = activity.tracks[0].segments[0].points

    expect(points[0].distance).toBe(0)
    expect(points[0].speed).toBe(0)
    expect(points[1].distance).toBeGreaterThan(0)
    expect(points[1].speed).toBeGreaterThan(0)
    expect(points[2].distance).toBeGreaterThan(points[1].distance!)
  })

  it('parses heart rate, cadence, power, and temperature from extensions', () => {
    const activity = parseGpx(GPX_WITH_EXTENSIONS, 'test.gpx')
    const points = activity.tracks[0].segments[0].points

    expect(points[0].heartRate).toBe(150)
    expect(points[0].cadence).toBe(85)
    expect(points[0].power).toBe(200)
    expect(points[0].temperature).toBe(22.5)

    expect(points[1].heartRate).toBe(155)
    expect(points[1].cadence).toBe(87)
    expect(points[1].power).toBe(210)
    expect(points[1].temperature).toBe(22.8)
  })

  it('parses multiple tracks', () => {
    const activity = parseGpx(GPX_MULTI_TRACK, 'multi.gpx')

    expect(activity.tracks).toHaveLength(2)
    expect(activity.tracks[0].name).toBe('Track A')
    expect(activity.tracks[1].name).toBe('Track B')
    expect(activity.tracks[0].segments[0].points).toHaveLength(2)
    expect(activity.tracks[1].segments[0].points).toHaveLength(2)
  })

  it('computes metadata with startTime, endTime, and duration', () => {
    const activity = parseGpx(MINIMAL_GPX, 'test.gpx')

    expect(activity.metadata.startTime).toBe(
      new Date('2024-01-01T08:00:00Z').getTime()
    )
    expect(activity.metadata.endTime).toBe(
      new Date('2024-01-01T08:00:20Z').getTime()
    )
    expect(activity.metadata.totalDuration).toBe(20000)
  })

  it('uses filename as name when GPX has no metadata name', () => {
    const gpx = `<?xml version="1.0"?><gpx><trk><trkseg>
      <trkpt lat="25" lon="121"><time>2024-01-01T00:00:00Z</time></trkpt>
    </trkseg></trk></gpx>`

    const activity = parseGpx(gpx, 'my-activity.gpx')
    expect(activity.name).toBe('my-activity')
  })

  it('throws on invalid XML', () => {
    expect(() => parseGpx('<not-valid', 'bad.gpx')).toThrow('Invalid GPX XML')
  })

  it('throws when no gpx root element', () => {
    const xml = '<?xml version="1.0"?><root></root>'
    expect(() => parseGpx(xml, 'bad.gpx')).toThrow('No <gpx> root element')
  })

  it('keeps track points without valid lat/lon (indoor workout support)', () => {
    const gpx = `<?xml version="1.0"?><gpx><trk><trkseg>
      <trkpt lat="" lon="121"><time>2024-01-01T00:00:00Z</time></trkpt>
      <trkpt lat="25" lon="121"><time>2024-01-01T00:00:01Z</time></trkpt>
    </trkseg></trk></gpx>`

    const activity = parseGpx(gpx, 'test.gpx')
    const points = activity.tracks[0].segments[0].points
    expect(points).toHaveLength(2)
    // Missing coordinate becomes undefined rather than dropping the point
    expect(points[0].lat).toBeUndefined()
    expect(points[0].lon).toBe(121)
    expect(points[1].lat).toBe(25)
  })
})
