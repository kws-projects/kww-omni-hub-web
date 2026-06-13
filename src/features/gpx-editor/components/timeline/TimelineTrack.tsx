import { cn } from '@/lib/utils'
import { X } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import type { Track } from '../../types/activity'
import type { Selection, TimeRange } from '../../types/editor'

interface TimelineTrackProps {
  track: Track
  activityName?: string
  activityId?: string
  timeRange: TimeRange
  selection: Selection | null
  isActive: boolean
  onSelect: (range: TimeRange, segmentId: string) => void
  onCloseGap?: (trackId: string, afterSegmentIndex: number) => void
}

export function TimelineTrack({
  track,
  activityName,
  timeRange,
  selection,
  isActive,
  onSelect,
  onCloseGap,
}: TimelineTrackProps) {
  const { t } = useTranslation()

  const segments = useMemo(() => {
    const duration = timeRange.end - timeRange.start
    if (duration <= 0) return []

    return track.segments.map(seg => {
      const segStart = seg.points[0]?.timestamp ?? 0
      const segEnd = seg.points[seg.points.length - 1]?.timestamp ?? 0
      const left = ((segStart - timeRange.start) / duration) * 100
      const width = ((segEnd - segStart) / duration) * 100

      const segDuration = segEnd - segStart
      const durationLabel = formatShortDuration(segDuration)

      return {
        id: seg.id,
        left: Math.max(0, left),
        width: Math.min(100 - left, width),
        pointCount: seg.points.length,
        durationLabel,
      }
    })
  }, [track, timeRange])

  const gaps = useMemo(() => {
    if (segments.length < 2) return []
    const result: { left: number; width: number; afterIndex: number }[] = []

    for (let i = 0; i < segments.length - 1; i++) {
      const segA = segments[i]
      const segB = segments[i + 1]
      const gapLeft = segA.left + segA.width
      const gapWidth = segB.left - gapLeft

      if (gapWidth > 0.5) {
        result.push({ left: gapLeft, width: gapWidth, afterIndex: i })
      }
    }
    return result
  }, [segments])

  const selectionOverlay = useMemo(() => {
    if (!selection || selection.trackId !== track.id) return null
    const duration = timeRange.end - timeRange.start
    if (duration <= 0) return null

    const left = ((selection.range.start - timeRange.start) / duration) * 100
    const width =
      ((selection.range.end - selection.range.start) / duration) * 100

    return {
      left: Math.max(0, left),
      width: Math.min(100 - left, width),
    }
  }, [selection, track.id, timeRange])

  const displayName = activityName || track.name

  return (
    <div
      className={cn(
        'group relative flex h-10 items-center rounded-md border px-2 transition-colors',
        isActive
          ? 'border-primary/40 bg-primary/5'
          : 'border-border bg-muted/30 hover:bg-muted/50'
      )}
    >
      <span
        className="mr-2 w-24 truncate text-[10px] font-medium text-muted-foreground"
        title={displayName}
      >
        {displayName}
      </span>

      <div className="relative flex-1 h-6 rounded bg-background/50">
        {segments.map(seg => (
          <button
            key={seg.id}
            className={cn(
              'absolute top-0.5 h-5 rounded-sm transition-colors cursor-pointer flex items-center justify-center overflow-hidden',
              isActive
                ? 'bg-indigo-500/30 hover:bg-indigo-500/50'
                : 'bg-muted-foreground/20 hover:bg-muted-foreground/30'
            )}
            style={{
              left: `${seg.left}%`,
              width: `${Math.max(seg.width, 0.5)}%`,
            }}
            onClick={() => {
              const segment = track.segments.find(s => s.id === seg.id)
              if (!segment || segment.points.length < 2) return
              onSelect(
                {
                  start: segment.points[0].timestamp,
                  end: segment.points[segment.points.length - 1].timestamp,
                },
                seg.id
              )
            }}
            title={`${seg.pointCount} pts · ${seg.durationLabel}`}
          >
            {seg.width > 8 && (
              <span className="text-[8px] text-foreground/60 truncate px-1">
                {seg.durationLabel}
              </span>
            )}
          </button>
        ))}

        {gaps.map(gap => (
          <button
            key={`gap-${gap.afterIndex}`}
            className="absolute top-0 h-full flex items-center justify-center group/gap cursor-pointer"
            style={{
              left: `${gap.left}%`,
              width: `${Math.max(gap.width, 1)}%`,
            }}
            onClick={() => onCloseGap?.(track.id, gap.afterIndex)}
            title={t('gpxEditor.panels.timeline.closeGap')}
          >
            <div className="h-full w-full border-x border-dashed border-destructive/30 bg-destructive/5 hover:bg-destructive/10 transition-colors flex items-center justify-center">
              <X className="size-2.5 text-destructive/50 opacity-0 group-hover/gap:opacity-100 transition-opacity" />
            </div>
          </button>
        ))}

        {selectionOverlay && (
          <div
            className="absolute top-0 h-full rounded-sm border-2 border-indigo-400/70 bg-indigo-400/20 pointer-events-none"
            style={{
              left: `${selectionOverlay.left}%`,
              width: `${selectionOverlay.width}%`,
            }}
          />
        )}
      </div>
    </div>
  )
}

function formatShortDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) return `${hours}h${minutes.toString().padStart(2, '0')}m`
  if (minutes > 0) return `${minutes}m${seconds.toString().padStart(2, '0')}s`
  return `${seconds}s`
}
