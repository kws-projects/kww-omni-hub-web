import type { FeatureCollection } from 'geojson'
import { useMemo } from 'react'
import { Layer, Source } from 'react-map-gl/maplibre'

import type { HoveredPoint } from '../../hooks/useEditorStore'

interface HoverMarkerProps {
  point: HoveredPoint
}

export function HoverMarker({ point }: HoverMarkerProps) {
  const data: FeatureCollection = useMemo(
    () => ({
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'Point',
            coordinates: [point.lon, point.lat],
          },
        },
      ],
    }),
    [point.lat, point.lon]
  )

  return (
    <Source id="hover-marker" type="geojson" data={data}>
      <Layer
        id="hover-marker-pulse"
        type="circle"
        paint={{
          'circle-radius': 12,
          'circle-color': 'rgba(99, 102, 241, 0.2)',
          'circle-stroke-width': 0,
        }}
      />
      <Layer
        id="hover-marker-dot"
        type="circle"
        paint={{
          'circle-radius': 6,
          'circle-color': '#6366f1',
          'circle-stroke-width': 2,
          'circle-stroke-color': '#ffffff',
        }}
      />
    </Source>
  )
}
