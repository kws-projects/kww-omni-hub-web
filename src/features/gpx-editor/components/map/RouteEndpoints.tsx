import type { FeatureCollection } from 'geojson'
import { useMemo } from 'react'
import { Layer, Source } from 'react-map-gl/maplibre'

import { pointHasLocation } from '../../types/activity'
import type { Activity } from '../../types/activity'

interface RouteEndpointsProps {
  activity: Activity
}

export function RouteEndpoints({ activity }: RouteEndpointsProps) {
  const endpoints: FeatureCollection | null = useMemo(() => {
    const allPoints = activity.tracks.flatMap(t =>
      t.segments.flatMap(s => s.points)
    )

    const validPoints = allPoints.filter(
      p => pointHasLocation(p) && p.lat !== 0 && p.lon !== 0
    )

    if (validPoints.length < 2) return null

    const start = validPoints[0]
    const end = validPoints[validPoints.length - 1]

    return {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: { type: 'start' },
          geometry: { type: 'Point', coordinates: [start.lon!, start.lat!] },
        },
        {
          type: 'Feature',
          properties: { type: 'end' },
          geometry: { type: 'Point', coordinates: [end.lon!, end.lat!] },
        },
      ],
    }
  }, [activity])

  if (!endpoints) return null

  return (
    <Source id="route-endpoints" type="geojson" data={endpoints}>
      <Layer
        id="route-endpoints-circle"
        type="circle"
        paint={{
          'circle-radius': 7,
          'circle-color': [
            'match',
            ['get', 'type'],
            'start',
            '#22c55e',
            'end',
            '#ef4444',
            '#6366f1',
          ],
          'circle-stroke-width': 2.5,
          'circle-stroke-color': '#ffffff',
        }}
      />
    </Source>
  )
}
