import { Activity } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import type { HoveredPoint } from '../../hooks/useEditorStore'
import { useEditorStore } from '../../hooks/useEditorStore'
import type { TrackPoint } from '../../types/activity'
import type { TimeRange } from '../../types/editor'
import type { SeriesConfig } from '../chart/ChartControls'
import { ChartControls } from '../chart/ChartControls'
import { SensorChart } from '../chart/SensorChart'

const KNOWN_FIELDS = new Set([
  'timestamp',
  'lat',
  'lon',
  'ele',
  'heartRate',
  'power',
  'cadence',
  'speed',
  'temperature',
  'distance',
])

const DEFAULT_SERIES: SeriesConfig[] = [
  {
    key: 'ele',
    labelKey: 'gpxEditor.chart.series.elevation',
    color: '#9ca3af',
    enabled: true,
  },
  {
    key: 'heartRate',
    labelKey: 'gpxEditor.chart.series.heartRate',
    color: '#ef4444',
    enabled: true,
  },
  {
    key: 'power',
    labelKey: 'gpxEditor.chart.series.power',
    color: '#a855f7',
    enabled: true,
  },
  {
    key: 'cadence',
    labelKey: 'gpxEditor.chart.series.cadence',
    color: '#f97316',
    enabled: true,
  },
  {
    key: 'speed',
    labelKey: 'gpxEditor.chart.series.speed',
    color: '#3b82f6',
    enabled: true,
  },
  {
    key: 'temperature',
    labelKey: 'gpxEditor.chart.series.temperature',
    color: '#06b6d4',
    enabled: true,
  },
]

const DYNAMIC_COLORS = [
  '#14b8a6',
  '#f43f5e',
  '#84cc16',
  '#eab308',
  '#8b5cf6',
  '#ec4899',
  '#10b981',
  '#f59e0b',
  '#6366f1',
  '#0ea5e9',
]

function detectDynamicFields(points: TrackPoint[]): string[] {
  const fieldSet = new Set<string>()
  const sampleSize = Math.min(points.length, 100)
  const step = Math.max(1, Math.floor(points.length / sampleSize))

  for (let i = 0; i < points.length; i += step) {
    const point = points[i]
    for (const key of Object.keys(point)) {
      if (!KNOWN_FIELDS.has(key) && typeof point[key] === 'number') {
        fieldSet.add(key)
      }
    }
  }

  return Array.from(fieldSet).sort()
}

function formatFieldName(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, c => c.toUpperCase())
    .trim()
}

export function ChartPanel() {
  const { t } = useTranslation()
  const {
    activities,
    activeFileId,
    unitSystem,
    activeTool,
    selection,
    setSelection,
    setHoveredPoint,
  } = useEditorStore()
  const [series, setSeries] = useState<SeriesConfig[]>(DEFAULT_SERIES)
  const [smoothing, setSmoothing] = useState(25)
  const prevDetectionKey = useRef<string | null>(null)

  const activeActivity = activeFileId ? activities.get(activeFileId) : undefined

  const points: TrackPoint[] = useMemo(() => {
    if (!activeActivity) return []
    return activeActivity.tracks.flatMap(t => t.segments.flatMap(s => s.points))
  }, [activeActivity])

  // Detect dynamic fields when activity data is actually available.
  // Key on both fileId AND point count to re-run after async parsing completes.
  useEffect(() => {
    const detectionKey = `${activeFileId}:${points.length}`
    if (detectionKey === prevDetectionKey.current) return
    prevDetectionKey.current = detectionKey

    if (points.length === 0) {
      setSeries(DEFAULT_SERIES)
      return
    }

    const dynamicFields = detectDynamicFields(points)
    if (dynamicFields.length === 0) {
      setSeries(DEFAULT_SERIES)
      return
    }

    const dynamicSeries: SeriesConfig[] = dynamicFields.map((field, idx) => ({
      key: field,
      labelKey: `dynamic:${field}`,
      color: DYNAMIC_COLORS[idx % DYNAMIC_COLORS.length],
      enabled: false,
    }))

    setSeries([...DEFAULT_SERIES, ...dynamicSeries])
  }, [activeFileId, points])

  const handleToggleSeries = (key: string) => {
    setSeries(prev =>
      prev.map(s => (s.key === key ? { ...s, enabled: !s.enabled } : s))
    )
  }

  const handleHover = useCallback(
    (point: HoveredPoint | null) => {
      setHoveredPoint(point)
    },
    [setHoveredPoint]
  )

  const isSelectable =
    activeTool === 'select' || activeTool === 'trim' || activeTool === 'split'

  const chartSelection: TimeRange | null = selection ? selection.range : null

  const handleSelectionChange = useCallback(
    (range: TimeRange | null) => {
      if (!range || !activeActivity) {
        setSelection(null)
        return
      }

      for (const track of activeActivity.tracks) {
        for (const segment of track.segments) {
          const segStart = segment.points[0]?.timestamp ?? 0
          const segEnd =
            segment.points[segment.points.length - 1]?.timestamp ?? 0
          if (range.start >= segStart && range.start <= segEnd) {
            setSelection({
              activityId: activeActivity.id,
              trackId: track.id,
              segmentId: segment.id,
              range,
            })
            return
          }
        }
      }

      const track = activeActivity.tracks[0]
      if (!track) return
      const segment = track.segments[0]
      if (!segment) return
      setSelection({
        activityId: activeActivity.id,
        trackId: track.id,
        segmentId: segment.id,
        range,
      })
    },
    [activeActivity, setSelection]
  )

  if (!activeActivity || points.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/20">
        <div className="text-center">
          <Activity className="mx-auto mb-2 size-8 text-muted-foreground/40" />
          <p className="text-sm text-muted-foreground">
            {t('gpxEditor.panels.chart.placeholder')}
          </p>
        </div>
      </div>
    )
  }

  const availableSeries = series.filter(s => {
    return points.some(p => p[s.key] !== undefined)
  })

  return (
    <div className="flex h-full flex-col">
      <ChartControls
        series={availableSeries}
        onToggleSeries={handleToggleSeries}
        smoothing={smoothing}
        onSmoothingChange={setSmoothing}
        formatLabel={s => {
          if (s.labelKey.startsWith('dynamic:')) {
            return formatFieldName(s.labelKey.replace('dynamic:', ''))
          }
          return t(s.labelKey)
        }}
      />
      <div className="flex-1 p-2">
        <SensorChart
          points={points}
          enabledSeries={availableSeries}
          smoothing={smoothing}
          unitSystem={unitSystem}
          selectable={isSelectable}
          selection={chartSelection}
          onSelectionChange={handleSelectionChange}
          onHover={handleHover}
        />
      </div>
    </div>
  )
}
