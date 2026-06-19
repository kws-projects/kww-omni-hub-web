import type { Feature, FeatureCollection } from 'geojson'
import { useMemo } from 'react'
import { Layer, Source } from 'react-map-gl/maplibre'

import { pointHasLocation } from '../../types/activity'
import type { Activity, TrackPoint } from '../../types/activity'
import type { RouteColorMetric } from './MapControls'

interface RouteLayerProps {
  activity: Activity
  isActive?: boolean
  colorMetric?: RouteColorMetric
}

const COLOR_RAMPS: Record<string, [number, string][]> = {
  heartRate: [
    [0, '#3b82f6'],
    [0.3, '#22c55e'],
    [0.6, '#eab308'],
    [0.85, '#f97316'],
    [1, '#ef4444'],
  ],
  speed: [
    [0, '#22c55e'],
    [0.4, '#84cc16'],
    [0.7, '#eab308'],
    [1, '#ef4444'],
  ],
  elevation: [
    [0, '#22c55e'],
    [0.4, '#84cc16'],
    [0.7, '#d97706'],
    [1, '#78350f'],
  ],
  power: [
    [0, '#c4b5fd'],
    [0.4, '#a78bfa'],
    [0.7, '#7c3aed'],
    [1, '#4c1d95'],
  ],
  cadence: [
    [0, '#67e8f9'],
    [0.4, '#22d3ee'],
    [0.7, '#0891b2'],
    [1, '#164e63'],
  ],
}

export function RouteLayer({
  activity,
  isActive = true,
  colorMetric = 'none',
}: RouteLayerProps) {
  const allPoints = useMemo(() => {
    return activity.tracks.flatMap(t => t.segments.flatMap(s => s.points))
  }, [activity])

  const useGradient = isActive && colorMetric !== 'none' && allPoints.length > 1

  const geojson = useMemo(() => {
    if (useGradient) {
      return activityToSingleLineGeoJSON(allPoints)
    }
    return activityToGeoJSON(activity)
  }, [activity, allPoints, useGradient])

  const gradientExpression = useMemo(() => {
    if (!useGradient) return undefined
    return buildGradientExpression(allPoints, colorMetric)
  }, [allPoints, colorMetric, useGradient])

  if (useGradient && gradientExpression) {
    return (
      <Source
        key={`gradient-${activity.id}-${colorMetric}`}
        id={`route-gradient-${activity.id}`}
        type="geojson"
        data={geojson}
        lineMetrics={true}
      >
        <Layer
          id={`route-line-gradient-${activity.id}`}
          type="line"
          paint={
            {
              'line-color': '#6366f1',
              'line-width': 4,
              'line-opacity': 0.9,
              'line-gradient': gradientExpression,
            } as never
          }
          layout={{
            'line-join': 'round',
            'line-cap': 'round',
          }}
        />
      </Source>
    )
  }

  return (
    <Source
      key={`flat-${activity.id}`}
      id={`route-flat-${activity.id}`}
      type="geojson"
      data={geojson}
    >
      <Layer
        id={`route-line-flat-${activity.id}`}
        type="line"
        paint={{
          'line-color': isActive ? '#6366f1' : '#94a3b8',
          'line-width': isActive ? 3 : 2,
          'line-opacity': isActive ? 0.9 : 0.4,
        }}
        layout={{
          'line-join': 'round',
          'line-cap': 'round',
        }}
      />
    </Source>
  )
}

function activityToGeoJSON(activity: Activity): FeatureCollection {
  const features: Feature[] = []

  for (const track of activity.tracks) {
    for (const segment of track.segments) {
      const validPoints = segment.points.filter(pointHasLocation)
      if (validPoints.length < 2) continue

      features.push({
        type: 'Feature',
        properties: {
          trackId: track.id,
          segmentId: segment.id,
        },
        geometry: {
          type: 'LineString',
          coordinates: validPoints.map(p => [p.lon!, p.lat!, p.ele ?? 0]),
        },
      })
    }
  }

  return {
    type: 'FeatureCollection',
    features,
  }
}

function activityToSingleLineGeoJSON(points: TrackPoint[]): Feature {
  const validPoints = points.filter(
    p => pointHasLocation(p) && p.lat !== 0 && p.lon !== 0
  )
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: validPoints.map(p => [p.lon!, p.lat!, p.ele ?? 0]),
    },
  }
}

function buildGradientExpression(
  points: TrackPoint[],
  metric: RouteColorMetric
): unknown[] | undefined {
  if (points.length < 2) return undefined

  const ramp = COLOR_RAMPS[metric]
  if (!ramp) return undefined

  const values: number[] = points.map(p => {
    switch (metric) {
      case 'heartRate':
        return p.heartRate ?? 0
      case 'speed':
        return p.speed ?? 0
      case 'elevation':
        return p.ele ?? 0
      case 'power':
        return p.power ?? 0
      case 'cadence':
        return p.cadence ?? 0
      default:
        return 0
    }
  })

  const validValues = values.filter(v => v > 0)
  if (validValues.length === 0) return undefined

  const min = Math.min(...validValues)
  const max = Math.max(...validValues)
  if (max === min) return undefined

  const totalDist = computeCumulativeDistances(points)
  const totalLength = totalDist[totalDist.length - 1]
  if (totalLength === 0) return undefined

  const SAMPLE_COUNT = 64
  const step = Math.max(1, Math.floor(points.length / SAMPLE_COUNT))

  const stops: unknown[] = ['interpolate', ['linear'], ['line-progress']]

  for (let i = 0; i < points.length; i += step) {
    const progress = totalDist[i] / totalLength
    const normalized = max > min ? (values[i] - min) / (max - min) : 0
    const color = interpolateRamp(ramp, Math.max(0, Math.min(1, normalized)))
    stops.push(progress, color)
  }

  const lastIdx = points.length - 1
  if (lastIdx % step !== 0) {
    const normalized = max > min ? (values[lastIdx] - min) / (max - min) : 0
    const color = interpolateRamp(ramp, Math.max(0, Math.min(1, normalized)))
    stops.push(1, color)
  }

  return stops
}

function computeCumulativeDistances(points: TrackPoint[]): number[] {
  const distances = [0]
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1]
    const curr = points[i]
    if (
      prev.lat !== undefined &&
      prev.lon !== undefined &&
      curr.lat !== undefined &&
      curr.lon !== undefined
    ) {
      const d = haversine(prev.lat, prev.lon, curr.lat, curr.lon)
      distances.push(distances[i - 1] + d)
    } else {
      distances.push(distances[i - 1])
    }
  }
  return distances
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
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

function interpolateRamp(ramp: [number, string][], t: number): string {
  if (t <= ramp[0][0]) return ramp[0][1]
  if (t >= ramp[ramp.length - 1][0]) return ramp[ramp.length - 1][1]

  for (let i = 0; i < ramp.length - 1; i++) {
    const [t0, c0] = ramp[i]
    const [t1, c1] = ramp[i + 1]
    if (t >= t0 && t <= t1) {
      const ratio = (t - t0) / (t1 - t0)
      return lerpColor(c0, c1, ratio)
    }
  }
  return ramp[0][1]
}

function lerpColor(a: string, b: string, t: number): string {
  const [r1, g1, b1] = hexToRgb(a)
  const [r2, g2, b2] = hexToRgb(b)
  const r = Math.round(r1 + (r2 - r1) * t)
  const g = Math.round(g1 + (g2 - g1) * t)
  const bl = Math.round(b1 + (b2 - b1) * t)
  return `rgb(${r},${g},${bl})`
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [
    parseInt(h.substring(0, 2), 16),
    parseInt(h.substring(2, 4), 16),
    parseInt(h.substring(4, 6), 16),
  ]
}
