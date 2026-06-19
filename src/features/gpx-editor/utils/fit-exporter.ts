import { Encoder } from '@garmin/fitsdk'

import type { Activity } from '../types/activity'

export function activityToFit(activity: Activity): Uint8Array {
  const encoder = new Encoder()

  const startTime = activity.metadata.startTime
    ? new Date(activity.metadata.startTime)
    : new Date()

  writeMesg(encoder, {
    mesgNum: 'fileId',
    type: 4,
    manufacturer: 1,
    product: 0,
    serialNumber: 0,
    timeCreated: startTime,
  })

  const allPoints = activity.tracks.flatMap(t =>
    t.segments.flatMap(s => s.points)
  )

  if (allPoints.length > 0) {
    writeMesg(encoder, {
      mesgNum: 'event',
      timestamp: new Date(allPoints[0].timestamp || Date.now()),
      event: 0,
      eventType: 0,
    })

    for (const point of allPoints) {
      const record: Record<string, unknown> = {
        mesgNum: 'record',
        timestamp: point.timestamp ? new Date(point.timestamp) : new Date(),
      }

      if (point.lat !== undefined && point.lon !== undefined) {
        record.positionLat = degreesToSemicircles(point.lat)
        record.positionLong = degreesToSemicircles(point.lon)
      }

      if (point.ele !== undefined) record.altitude = point.ele
      if (point.heartRate !== undefined) record.heartRate = point.heartRate
      if (point.power !== undefined) record.power = point.power
      if (point.cadence !== undefined) record.cadence = point.cadence
      if (point.speed !== undefined) record.speed = point.speed
      if (point.temperature !== undefined)
        record.temperature = point.temperature
      if (point.distance !== undefined) record.distance = point.distance

      writeMesg(encoder, record)
    }

    const endTimestamp = allPoints[allPoints.length - 1].timestamp || Date.now()
    writeMesg(encoder, {
      mesgNum: 'event',
      timestamp: new Date(endTimestamp),
      event: 0,
      eventType: 4,
    })
  }

  return encoder.close()
}

function writeMesg(encoder: Encoder, mesg: Record<string, unknown>) {
  encoder.writeMesg(mesg as unknown as Parameters<typeof encoder.writeMesg>[0])
}

function degreesToSemicircles(degrees: number): number {
  return Math.round(degrees * (Math.pow(2, 31) / 180))
}
