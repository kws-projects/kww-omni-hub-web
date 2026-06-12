import type { Feature } from 'geojson'
import { useMemo } from 'react'
import { Layer, Source } from 'react-map-gl/maplibre'

import type { Activity } from '../../types/activity'
import type { Selection } from '../../types/editor'

interface SelectionHighlightProps {
  activity: Activity
  selection: Selection
}

export function SelectionHighlight({
  activity,
  selection,
}: SelectionHighlightProps) {
  const geojson = useMemo(() => {
    const track = activity.tracks.find(t => t.id === selection.trackId)
    if (!track) return null

    const segment = track.segments.find(s => s.id === selection.segmentId)
    if (!segment) return null

    const selectedPoints = segment.points.filter(
      p =>
        p.timestamp >= selection.range.start &&
        p.timestamp <= selection.range.end
    )

    if (selectedPoints.length < 2) return null

    const feature: Feature = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: selectedPoints.map(p => [p.lon, p.lat, p.ele ?? 0]),
      },
    }

    return {
      type: 'FeatureCollection' as const,
      features: [feature],
    }
  }, [activity, selection])

  if (!geojson) return null

  return (
    <Source id="selection-highlight" type="geojson" data={geojson}>
      <Layer
        id="selection-highlight-line"
        type="line"
        paint={{
          'line-color': '#f59e0b',
          'line-width': 5,
          'line-opacity': 0.8,
        }}
        layout={{
          'line-join': 'round',
          'line-cap': 'round',
        }}
      />
    </Source>
  )
}
