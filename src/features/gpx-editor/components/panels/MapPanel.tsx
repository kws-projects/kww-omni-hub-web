import 'maplibre-gl/dist/maplibre-gl.css'

import { MapPin, MapPinOff } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import MapGL from 'react-map-gl/maplibre'
import type { MapRef } from 'react-map-gl/maplibre'

import { useEditorStore } from '../../hooks/useEditorStore'
import { activityHasLocation } from '../../types/activity'
import type { Activity } from '../../types/activity'
import { HoverMarker } from '../map/HoverMarker'
import { MapControls } from '../map/MapControls'
import type { RouteColorMetric } from '../map/MapControls'
import { RouteEndpoints } from '../map/RouteEndpoints'
import { RouteLayer } from '../map/RouteLayer'
import { SelectionHighlight } from '../map/SelectionHighlight'

const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty'

export function MapPanel() {
  const { t } = useTranslation()
  const mapRef = useRef<MapRef>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [colorMetric, setColorMetric] = useState<RouteColorMetric>('none')
  const { activities, activeFileId, selection, hoveredPoint } = useEditorStore()

  const activeActivity = activeFileId ? activities.get(activeFileId) : undefined
  const allActivities = useMemo(
    () => Array.from(activities.values()),
    [activities]
  )

  const fitToActivity = useCallback((activity: Activity | undefined) => {
    if (!activity || !mapRef.current) return
    const bounds = getActivityBounds(activity)
    if (!bounds) return

    mapRef.current.fitBounds(bounds, {
      padding: 50,
      duration: 500,
    })
  }, [])

  useEffect(() => {
    if (mapLoaded && activeActivity) {
      fitToActivity(activeActivity)
    }
  }, [activeActivity, mapLoaded, fitToActivity])

  const handleMapLoad = useCallback(() => {
    setMapLoaded(true)
  }, [])

  const hasAnyLocation = useMemo(
    () => allActivities.some(activityHasLocation),
    [allActivities]
  )

  if (allActivities.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <MapPin className="mx-auto mb-2 size-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {t('gpxEditor.panels.map.placeholder')}
          </p>
        </div>
      </div>
    )
  }

  if (!hasAnyLocation) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/30">
        <div className="text-center">
          <MapPinOff className="mx-auto mb-2 size-8 text-muted-foreground/40" />
          <p className="text-sm font-medium text-muted-foreground">
            {t('gpxEditor.panels.map.noLocation')}
          </p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            {t('gpxEditor.panels.map.noLocationDesc')}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full">
      <MapControls
        colorMetric={colorMetric}
        onColorMetricChange={setColorMetric}
      />
      <MapGL
        ref={mapRef}
        initialViewState={{
          longitude: 114.17,
          latitude: 22.32,
          zoom: 2,
        }}
        onLoad={handleMapLoad}
        mapStyle={MAP_STYLE}
        style={{ width: '100%', height: '100%' }}
      >
        {allActivities.map(activity => (
          <RouteLayer
            key={activity.id}
            activity={activity}
            isActive={activity.id === activeActivity?.id}
            colorMetric={colorMetric}
          />
        ))}
        {activeActivity && <RouteEndpoints activity={activeActivity} />}
        {activeActivity && selection && (
          <SelectionHighlight activity={activeActivity} selection={selection} />
        )}
        {hoveredPoint && <HoverMarker point={hoveredPoint} />}
      </MapGL>
    </div>
  )
}

function getActivityBounds(
  activity: Activity
): [[number, number], [number, number]] | null {
  let minLon = Infinity
  let maxLon = -Infinity
  let minLat = Infinity
  let maxLat = -Infinity

  for (const track of activity.tracks) {
    for (const segment of track.segments) {
      for (const point of segment.points) {
        if (point.lon === undefined || point.lat === undefined) continue
        if (point.lon < minLon) minLon = point.lon
        if (point.lon > maxLon) maxLon = point.lon
        if (point.lat < minLat) minLat = point.lat
        if (point.lat > maxLat) maxLat = point.lat
      }
    }
  }

  if (!isFinite(minLon)) return null
  return [
    [minLon, minLat],
    [maxLon, maxLat],
  ]
}
