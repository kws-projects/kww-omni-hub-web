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

  // Build developer field name mapping from fieldDescriptionMesgs.
  // The SDK uses numeric keys (0, 1, 2...) in record.developerFields;
  // the actual human-readable names are in fieldDescriptionMesgs.
  const devFieldNameMap = buildDevFieldNameMap(
    messages as unknown as Record<string, unknown>
  )

  const points = recordsToPoints(records, devFieldNameMap)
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

interface FitFieldDescription {
  key?: number
  fieldName?: string
  units?: string
}

export function buildDevFieldNameMap(
  messages: Record<string, unknown>
): Map<string, string> {
  const map = new Map<string, string>()
  const fieldDescs = (messages.fieldDescriptionMesgs ?? []) as
    | FitFieldDescription[]
    | undefined

  if (!fieldDescs) return map

  for (const desc of fieldDescs) {
    if (desc.key !== undefined && desc.fieldName) {
      // Convert field name to a valid camelCase key for use in TrackPoint
      // e.g. "Leg Spring Stiffness" -> "legSpringStiffness"
      // e.g. "skin_temperature" -> "skinTemperature"
      const cleanName = desc.fieldName
        .replace(/[_\s]+/g, ' ')
        .replace(/[^a-zA-Z0-9 ]/g, '')
        .trim()
        .replace(/\s+(.)/g, (_, c: string) => c.toUpperCase())
        .replace(/^\w/, c => c.toLowerCase())
      map.set(String(desc.key), cleanName || `devField${desc.key}`)
    }
  }

  return map
}

function recordsToPoints(
  records: FitRecord[],
  devFieldNameMap: Map<string, string>
): TrackPoint[] {
  const points: TrackPoint[] = []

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
    'compressedSpeedDistance',
    'compressedAccumulatedPower',
    'cycles',
    'fractionalCadence',
    'enhancedRespirationRate',
    'respirationRate',
  ])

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

    // Developer fields from FIT SDK use numeric keys; map them to readable names
    if (record.developerFields) {
      for (const [numericKey, value] of Object.entries(
        record.developerFields
      )) {
        if (typeof value === 'number' && isFinite(value)) {
          const fieldName =
            devFieldNameMap.get(numericKey) ?? `devField${numericKey}`
          // Skip if it would overwrite a standard field already set on point
          if (!KNOWN_FIT_KEYS.has(fieldName) && !(fieldName in point)) {
            point[fieldName] = value
          }
        }
      }
    }

    // Also capture any other non-standard numeric fields directly on record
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
