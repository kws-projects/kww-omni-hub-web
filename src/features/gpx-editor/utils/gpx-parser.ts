import type {
  Activity,
  ActivityMetadata,
  Track,
  TrackPoint,
  TrackSegment,
} from '../types/activity'

export function parseGpx(xmlString: string, fileName: string): Activity {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlString, 'application/xml')
  const errorNode = doc.querySelector('parsererror')
  if (errorNode) {
    throw new Error(`Invalid GPX XML: ${errorNode.textContent}`)
  }

  const gpxEl = doc.querySelector('gpx')
  if (!gpxEl) throw new Error('No <gpx> root element found')

  const tracks = parseTracks(gpxEl)
  enrichWithDistanceAndSpeed(tracks)
  const metadata = computeMetadata(tracks)

  return {
    id: crypto.randomUUID(),
    name:
      gpxEl.querySelector('metadata > name')?.textContent ??
      fileName.replace(/\.gpx$/i, ''),
    sourceFormat: 'gpx',
    metadata,
    tracks,
  }
}

function parseTracks(gpxEl: Element): Track[] {
  const trkEls = gpxEl.querySelectorAll('trk')
  const tracks: Track[] = []

  trkEls.forEach((trkEl, trkIdx) => {
    const segments: TrackSegment[] = []
    const trksegEls = trkEl.querySelectorAll('trkseg')

    trksegEls.forEach((segEl, segIdx) => {
      const points = parseTrackPoints(segEl)
      if (points.length > 0) {
        segments.push({
          id: `seg-${trkIdx}-${segIdx}`,
          points,
        })
      }
    })

    if (segments.length > 0) {
      tracks.push({
        id: `trk-${trkIdx}`,
        name: trkEl.querySelector('name')?.textContent ?? `Track ${trkIdx + 1}`,
        segments,
      })
    }
  })

  return tracks
}

function parseTrackPoints(segEl: Element): TrackPoint[] {
  const trkptEls = segEl.querySelectorAll('trkpt')
  const points: TrackPoint[] = []

  trkptEls.forEach(ptEl => {
    const rawLat = parseFloat(ptEl.getAttribute('lat') ?? '')
    const rawLon = parseFloat(ptEl.getAttribute('lon') ?? '')

    const point: TrackPoint = {
      timestamp: 0,
      lat: isNaN(rawLat) ? undefined : rawLat,
      lon: isNaN(rawLon) ? undefined : rawLon,
    }

    const eleEl = ptEl.querySelector('ele')
    if (eleEl?.textContent) {
      point.ele = parseFloat(eleEl.textContent)
    }

    const timeEl = ptEl.querySelector('time')
    if (timeEl?.textContent) {
      point.timestamp = new Date(timeEl.textContent).getTime()
    }

    const extensions = ptEl.querySelector('extensions')
    if (extensions) {
      parseExtensions(extensions, point)
    }

    points.push(point)
  })

  return points
}

function parseExtensions(extensions: Element, point: TrackPoint) {
  const hr =
    extensions.querySelector('hr') ??
    extensions.querySelector('[localName="hr"]') ??
    findByLocalName(extensions, 'hr')
  if (hr?.textContent) point.heartRate = parseInt(hr.textContent)

  const cad =
    extensions.querySelector('cad') ?? findByLocalName(extensions, 'cad')
  if (cad?.textContent) point.cadence = parseInt(cad.textContent)

  const power =
    extensions.querySelector('power') ??
    findByLocalName(extensions, 'power') ??
    findByLocalName(extensions, 'watts')
  if (power?.textContent) point.power = parseInt(power.textContent)

  const temp =
    extensions.querySelector('atemp') ?? findByLocalName(extensions, 'atemp')
  if (temp?.textContent) point.temperature = parseFloat(temp.textContent)
}

function findByLocalName(parent: Element, localName: string): Element | null {
  for (const child of Array.from(parent.querySelectorAll('*'))) {
    if (child.localName === localName) return child
  }
  return null
}

function enrichWithDistanceAndSpeed(tracks: Track[]): void {
  for (const track of tracks) {
    for (const segment of track.segments) {
      let cumulativeDistance = 0
      for (let i = 0; i < segment.points.length; i++) {
        const point = segment.points[i]
        if (i === 0) {
          point.distance = point.distance ?? 0
          point.speed = point.speed ?? 0
          continue
        }
        const prev = segment.points[i - 1]

        const hasCoords =
          point.lat !== undefined &&
          point.lon !== undefined &&
          prev.lat !== undefined &&
          prev.lon !== undefined
        if (hasCoords) {
          const d = haversine(prev.lat!, prev.lon!, point.lat!, point.lon!)
          cumulativeDistance += d
          point.distance = cumulativeDistance

          const dt = (point.timestamp - prev.timestamp) / 1000
          point.speed = dt > 0 ? d / dt : 0
        }
      }
    }
  }
}

function haversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLon = ((lon2 - lon1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function computeMetadata(tracks: Track[]): ActivityMetadata {
  const allPoints = tracks.flatMap(t => t.segments.flatMap(s => s.points))
  if (allPoints.length === 0) return {}

  const timestamps = allPoints
    .map(p => p.timestamp)
    .filter(t => t > 0)
    .sort((a, b) => a - b)

  const totalDistance = allPoints[allPoints.length - 1]?.distance ?? 0

  return {
    startTime: timestamps[0],
    endTime: timestamps[timestamps.length - 1],
    totalDuration:
      timestamps.length >= 2
        ? timestamps[timestamps.length - 1] - timestamps[0]
        : undefined,
    totalDistance: totalDistance > 0 ? totalDistance : undefined,
  }
}
