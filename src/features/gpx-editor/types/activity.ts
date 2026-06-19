export interface TrackPoint {
  timestamp: number
  lat?: number
  lon?: number
  ele?: number
  heartRate?: number
  power?: number
  cadence?: number
  speed?: number
  temperature?: number
  distance?: number
  [key: string]: number | undefined
}

export interface TrackSegment {
  id: string
  points: TrackPoint[]
}

export interface Track {
  id: string
  name: string
  segments: TrackSegment[]
}

export interface ActivityMetadata {
  startTime?: number
  endTime?: number
  totalDistance?: number
  totalDuration?: number
  device?: string
  sport?: string
}

export interface Activity {
  id: string
  name: string
  sourceFormat: 'gpx' | 'fit'
  metadata: ActivityMetadata
  tracks: Track[]
}

export function pointHasLocation(p: TrackPoint): boolean {
  return (
    p.lat !== undefined &&
    p.lon !== undefined &&
    isFinite(p.lat) &&
    isFinite(p.lon)
  )
}

export function activityHasLocation(activity: Activity): boolean {
  return activity.tracks.some(t =>
    t.segments.some(s => s.points.some(pointHasLocation))
  )
}
