import type { Activity, Track, TrackSegment } from '../types/activity'
import type { Selection } from '../types/editor'

/**
 * Trim: removes selected points from a segment, splitting it into two parts
 * with a proportional gap between them (timestamps are preserved).
 */
export function trimSelection(
  activity: Activity,
  selection: Selection
): Activity {
  return {
    ...activity,
    tracks: activity.tracks.map(track => {
      if (track.id !== selection.trackId) return track

      const newSegments: TrackSegment[] = []
      for (const seg of track.segments) {
        if (seg.id !== selection.segmentId) {
          newSegments.push(seg)
          continue
        }

        const before = seg.points.filter(
          p => p.timestamp < selection.range.start
        )
        const after = seg.points.filter(p => p.timestamp > selection.range.end)

        if (before.length > 0) {
          newSegments.push({ id: `${seg.id}-before`, points: before })
        }
        if (after.length > 0) {
          newSegments.push({ id: `${seg.id}-after`, points: after })
        }
      }

      return { ...track, segments: newSegments }
    }),
  }
}

/**
 * Split: splits a segment at the selection start point into two segments.
 */
export function splitAtSelection(
  activity: Activity,
  selection: Selection
): Activity {
  return {
    ...activity,
    tracks: activity.tracks.map(track => {
      if (track.id !== selection.trackId) return track

      const newSegments: TrackSegment[] = []
      for (const seg of track.segments) {
        if (seg.id !== selection.segmentId) {
          newSegments.push(seg)
          continue
        }

        const splitTime = selection.range.start
        const before = seg.points.filter(p => p.timestamp <= splitTime)
        const after = seg.points.filter(p => p.timestamp > splitTime)

        if (before.length > 0) {
          newSegments.push({ id: `${seg.id}-a`, points: before })
        }
        if (after.length > 0) {
          newSegments.push({ id: `${seg.id}-b`, points: after })
        }
      }

      return { ...track, segments: newSegments }
    }),
  }
}

/**
 * Close Gap: merges two adjacent segments by shifting the second segment's
 * timestamps backward to eliminate the time gap between them.
 */
export function closeGap(
  activity: Activity,
  trackId: string,
  afterSegmentIndex: number
): Activity {
  return {
    ...activity,
    tracks: activity.tracks.map(track => {
      if (track.id !== trackId) return track
      if (
        afterSegmentIndex < 0 ||
        afterSegmentIndex >= track.segments.length - 1
      )
        return track

      const segA = track.segments[afterSegmentIndex]
      const segB = track.segments[afterSegmentIndex + 1]

      const lastPointA = segA.points[segA.points.length - 1]
      const firstPointB = segB.points[0]
      if (!lastPointA || !firstPointB) return track

      const gap = firstPointB.timestamp - lastPointA.timestamp
      if (gap <= 0) return track

      const shiftedPoints = segB.points.map(p => ({
        ...p,
        timestamp: p.timestamp - gap,
      }))

      const mergedSegment: TrackSegment = {
        id: segA.id,
        points: [...segA.points, ...shiftedPoints],
      }

      const newSegments = [...track.segments]
      newSegments.splice(afterSegmentIndex, 2, mergedSegment)

      return { ...track, segments: newSegments }
    }),
  }
}

/**
 * Merge Activities: combines multiple activities into one by appending
 * them sequentially with adjusted timestamps.
 */
export function mergeActivities(activities: Activity[]): Activity {
  if (activities.length === 0) throw new Error('No activities to merge')
  if (activities.length === 1) return activities[0]

  const sorted = [...activities].sort((a, b) => {
    const aStart = a.metadata.startTime ?? 0
    const bStart = b.metadata.startTime ?? 0
    return aStart - bStart
  })

  const allSegments: TrackSegment[] = []
  let timeOffset = 0

  for (let i = 0; i < sorted.length; i++) {
    const activity = sorted[i]
    for (const track of activity.tracks) {
      for (const segment of track.segments) {
        if (segment.points.length === 0) continue

        const segStart = segment.points[0].timestamp

        const shiftedPoints = segment.points.map(p => ({
          ...p,
          timestamp: p.timestamp - segStart + timeOffset,
        }))

        allSegments.push({
          id: `merged-seg-${allSegments.length}`,
          points: shiftedPoints,
        })

        timeOffset = shiftedPoints[shiftedPoints.length - 1].timestamp + 1000
      }
    }
  }

  const mergedTrack: Track = {
    id: 'merged-trk-0',
    name: sorted.map(a => a.name).join(' + '),
    segments: allSegments,
  }

  const allPoints = allSegments.flatMap(s => s.points)
  const timestamps = allPoints
    .map(p => p.timestamp)
    .filter(t => t > 0)
    .sort((a, b) => a - b)

  return {
    id: crypto.randomUUID(),
    name: sorted.map(a => a.name).join(' + '),
    sourceFormat: sorted[0].sourceFormat,
    metadata: {
      startTime: timestamps[0],
      endTime: timestamps[timestamps.length - 1],
      totalDuration:
        timestamps.length >= 2
          ? timestamps[timestamps.length - 1] - timestamps[0]
          : undefined,
    },
    tracks: [mergedTrack],
  }
}

/**
 * Merge: combines two consecutive tracks into one.
 */
export function mergeTracks(activity: Activity, trackIds: string[]): Activity {
  if (trackIds.length < 2) return activity

  const tracksToMerge: Track[] = []
  const remainingTracks: Track[] = []

  for (const track of activity.tracks) {
    if (trackIds.includes(track.id)) {
      tracksToMerge.push(track)
    } else {
      remainingTracks.push(track)
    }
  }

  if (tracksToMerge.length < 2) return activity

  const mergedSegments = tracksToMerge.flatMap(t => t.segments)
  const mergedTrack: Track = {
    id: `merged-${Date.now()}`,
    name: tracksToMerge.map(t => t.name).join(' + '),
    segments: mergedSegments,
  }

  const firstIndex = activity.tracks.findIndex(t => trackIds.includes(t.id))
  remainingTracks.splice(firstIndex, 0, mergedTrack)

  return { ...activity, tracks: remainingTracks }
}
