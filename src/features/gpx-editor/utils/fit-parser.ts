import { Decoder, Stream } from '@garmin/fitsdk'

import type {
  Activity,
  ActivityMetadata,
  Track,
  TrackPoint,
  TrackSegment,
} from '../types/activity'

export function parseFit(buffer: ArrayBuffer, fileName: string): Activity {
  const stream = Stream.fromArrayBuffer(buffer)

  if (!Decoder.isFIT(stream)) {
    throw new Error('File is not a valid FIT file')
  }

  const decoder = new Decoder(stream)
  const { messages, errors } = decoder.read()

  if (errors.length > 0) {
    throw new Error(
      `FIT decode errors: ${errors.map(e => e.message).join(', ')}`
    )
  }

  const records = (messages.recordMesgs ?? []) as unknown as FitRecord[]
  const sessions = (messages.sessionMesgs ?? []) as unknown as FitSession[]
  const fileId = messages.fileIdMesgs?.[0] as unknown as FitFileId | undefined

  const points = recordsToPoints(records)
  const metadata = extractMetadata(sessions, fileId, points)

  const segment: TrackSegment = {
    id: 'seg-0',
    points,
  }

  const track: Track = {
    id: 'trk-0',
    name: metadata.sport ?? fileName.replace(/\.fit$/i, ''),
    segments: [segment],
  }

  return {
    id: crypto.randomUUID(),
    name: fileName.replace(/\.fit$/i, ''),
    sourceFormat: 'fit',
    metadata,
    tracks: [track],
  }
}

interface FitRecord {
  timestamp?: Date | number
  positionLat?: number
  positionLong?: number
  altitude?: number
  enhancedAltitude?: number
  heartRate?: number
  power?: number
  cadence?: number
  speed?: number
  enhancedSpeed?: number
  temperature?: number
  distance?: number
  developerFields?: Record<string, number | string | undefined>
  [key: string]: unknown
}

function recordsToPoints(records: FitRecord[]): TrackPoint[] {
  const points: TrackPoint[] = []

  for (const record of records) {
    const lat = semicirclesToDegrees(record.positionLat)
    const lon = semicirclesToDegrees(record.positionLong)

    if (lat === undefined || lon === undefined) continue

    const point: TrackPoint = {
      timestamp: toTimestamp(record.timestamp),
      lat,
      lon,
    }

    const ele = record.enhancedAltitude ?? record.altitude
    if (ele !== undefined) point.ele = ele

    if (record.heartRate !== undefined) point.heartRate = record.heartRate
    if (record.power !== undefined) point.power = record.power
    if (record.cadence !== undefined) point.cadence = record.cadence

    const speed = record.enhancedSpeed ?? record.speed
    if (speed !== undefined) point.speed = speed

    if (record.temperature !== undefined) point.temperature = record.temperature
    if (record.distance !== undefined) point.distance = record.distance

    if (record.developerFields) {
      for (const [key, value] of Object.entries(record.developerFields)) {
        if (typeof value === 'number' && isFinite(value)) {
          point[key] = value
        }
      }
    }

    const KNOWN_FIT_KEYS = new Set([
      'timestamp',
      'positionLat',
      'positionLong',
      'altitude',
      'enhancedAltitude',
      'heartRate',
      'power',
      'cadence',
      'speed',
      'enhancedSpeed',
      'temperature',
      'distance',
      'developerFields',
      'compressed_speed_distance',
    ])
    for (const [key, value] of Object.entries(record)) {
      if (
        !KNOWN_FIT_KEYS.has(key) &&
        typeof value === 'number' &&
        isFinite(value)
      ) {
        point[key] = value
      }
    }

    points.push(point)
  }

  return points
}

function semicirclesToDegrees(
  semicircles: number | undefined
): number | undefined {
  if (semicircles === undefined || semicircles === null) return undefined
  return semicircles * (180 / Math.pow(2, 31))
}

interface FitSession {
  sport?: string | number
  startTime?: Date | number
  totalElapsedTime?: number
  totalDistance?: number
}

interface FitFileId {
  manufacturer?: string
  product?: number
}

function toTimestamp(value: Date | number | undefined): number {
  if (value === undefined || value === null) return 0
  if (value instanceof Date) return value.getTime()
  return value
}

function extractMetadata(
  sessions: FitSession[],
  fileId: FitFileId | undefined,
  points: TrackPoint[]
): ActivityMetadata {
  const session = sessions[0]
  const timestamps = points
    .map(p => p.timestamp)
    .filter(t => t > 0)
    .sort((a, b) => a - b)

  return {
    startTime: toTimestamp(session?.startTime) || timestamps[0],
    endTime: timestamps[timestamps.length - 1],
    totalDistance: session?.totalDistance,
    totalDuration: session?.totalElapsedTime
      ? session.totalElapsedTime * 1000
      : undefined,
    device: fileId?.manufacturer,
    sport: session?.sport !== undefined ? String(session.sport) : undefined,
  }
}
