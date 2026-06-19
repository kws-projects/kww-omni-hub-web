import type { Feature, FeatureCollection } from 'geojson'
import { useMemo } from 'react'
import { Layer, Source } from 'react-map-gl/maplibre'

import { pointHasLocation } from '../../types/activity'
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
  const geojson: FeatureCollection | null = useMemo(() => {
    const allPoints = activity.tracks.flatMap(t =>
      t.segments.flatMap(s => s.points)
    )

    const selectedPoints = allPoints.filter(
      p =>
        p.timestamp >= selection.range.start &&
        p.timestamp <= selection.range.end &&
        pointHasLocation(p) &&
        p.lat !== 0 &&
        p.lon !== 0
    )

    if (selectedPoints.length < 2) return null

    const feature: Feature = {
      type: 'Feature',
      properties: {},
      geometry: {
        type: 'LineString',
        coordinates: selectedPoints.map(p => [p.lon!, p.lat!, p.ele ?? 0]),
      },
    }

    return {
      type: 'FeatureCollection',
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
          'line-opacity': 0.85,
        }}
        layout={{
          'line-join': 'round',
          'line-cap': 'round',
        }}
      />
    </Source>
  )
}
