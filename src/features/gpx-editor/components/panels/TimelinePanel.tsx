import { GalleryHorizontalEnd, Trash2 } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useEditorStore } from '../../hooks/useEditorStore'
import type { TrackPoint } from '../../types/activity'
import type { TimeRange } from '../../types/editor'

interface MetricTrack {
  key: string
  label: string
  color: string
  availability: { start: number; end: number }[]
}

const KNOWN_METRIC_COLORS: Record<string, string> = {
  ele: '#d1d5db',
  heartRate: '#ef4444',
  power: '#a855f7',
  cadence: '#f97316',
  speed: '#3b82f6',
  temperature: '#06b6d4',
}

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

const KNOWN_FIELDS = new Set(['timestamp', 'lat', 'lon', 'distance'])

function formatFieldName(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, c => c.toUpperCase())
    .trim()
}

export function TimelinePanel() {
  const { t } = useTranslation()
  const { activities, activeFileId, deleteMetric } = useEditorStore()

  const activeActivity = activeFileId ? activities.get(activeFileId) : undefined

  const points: TrackPoint[] = useMemo(() => {
    if (!activeActivity) return []
    return activeActivity.tracks.flatMap(t => t.segments.flatMap(s => s.points))
  }, [activeActivity])

  const globalTimeRange: TimeRange = useMemo(() => {
    let start = Infinity
    let end = -Infinity
    for (const p of points) {
      if (p.timestamp > 0) {
        if (p.timestamp < start) start = p.timestamp
        if (p.timestamp > end) end = p.timestamp
      }
    }
    return { start: isFinite(start) ? start : 0, end: isFinite(end) ? end : 1 }
  }, [points])

  const metricTracks: MetricTrack[] = useMemo(() => {
    if (points.length === 0) return []

    const metricKeys = new Set<string>()
    for (const point of points) {
      for (const key of Object.keys(point)) {
        if (!KNOWN_FIELDS.has(key) && typeof point[key] === 'number') {
          metricKeys.add(key)
        }
      }
    }

    let dynamicIdx = 0
    return Array.from(metricKeys)
      .sort((a, b) => {
        const aKnown = a in KNOWN_METRIC_COLORS
        const bKnown = b in KNOWN_METRIC_COLORS
        if (aKnown && !bKnown) return -1
        if (!aKnown && bKnown) return 1
        return a.localeCompare(b)
      })
      .map(key => {
        const color =
          KNOWN_METRIC_COLORS[key] ??
          DYNAMIC_COLORS[dynamicIdx++ % DYNAMIC_COLORS.length]

        const translationKey = `gpxEditor.chart.series.${key}`
        const translated = t(translationKey)
        const label =
          translated !== translationKey ? translated : formatFieldName(key)

        // Compute availability ranges (contiguous spans where metric has data)
        const availability: { start: number; end: number }[] = []
        let rangeStart: number | null = null

        for (const point of points) {
          const hasValue = point[key] !== undefined
          if (hasValue && rangeStart === null) {
            rangeStart = point.timestamp
          } else if (!hasValue && rangeStart !== null) {
            availability.push({ start: rangeStart, end: point.timestamp })
            rangeStart = null
          }
        }
        if (rangeStart !== null) {
          availability.push({
            start: rangeStart,
            end: points[points.length - 1].timestamp,
          })
        }

        return { key, label, color, availability }
      })
      .filter(track => track.availability.length > 0)
  }, [points, t])

  if (!activeActivity || points.length === 0) {
    return (
      <div className="flex h-full items-center justify-center bg-muted/10">
        <div className="text-center">
          <GalleryHorizontalEnd className="mx-auto mb-2 size-6 text-muted-foreground/40" />
          <p className="text-xs text-muted-foreground">
            {t('gpxEditor.panels.timeline.placeholder')}
          </p>
        </div>
      </div>
    )
  }

  const duration = globalTimeRange.end - globalTimeRange.start

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-3 py-1.5">
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t('gpxEditor.panels.timeline.title')}
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto">
        <table className="w-full text-[11px]">
          <tbody>
            {metricTracks.map(track => (
              <tr
                key={track.key}
                className="group border-b border-border/50 hover:bg-muted/30"
              >
                <td className="w-36 shrink-0 px-3 py-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: track.color }}
                    />
                    <span className="truncate font-medium text-foreground/80">
                      {track.label}
                    </span>
                  </div>
                </td>
                <td className="px-2 py-1">
                  <div className="relative h-4 rounded bg-muted/40">
                    {track.availability.map((range, i) => {
                      const left =
                        ((range.start - globalTimeRange.start) / duration) * 100
                      const width = ((range.end - range.start) / duration) * 100
                      return (
                        <div
                          key={i}
                          className="absolute top-0.5 h-3 rounded-sm"
                          style={{
                            left: `${Math.max(0, left)}%`,
                            width: `${Math.max(0.5, Math.min(100 - left, width))}%`,
                            backgroundColor: `${track.color}50`,
                            border: `1px solid ${track.color}80`,
                          }}
                        />
                      )
                    })}
                  </div>
                </td>
                <td className="w-8 px-1 py-1">
                  <button
                    onClick={() => deleteMetric(track.key)}
                    className="flex size-5 items-center justify-center rounded text-muted-foreground/50 opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"
                    title={t('common.delete')}
                  >
                    <Trash2 className="size-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
