import { GalleryHorizontalEnd } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useEditorStore } from '../../hooks/useEditorStore'
import type { TimeRange } from '../../types/editor'
import { TimelineCursor } from '../timeline/TimelineCursor'
import { TimelineTrack } from '../timeline/TimelineTrack'

export function TimelinePanel() {
  const { t } = useTranslation()
  const { activities, activeFileId, selection, setSelection, closeGap } =
    useEditorStore()
  const [cursorTime] = useState<number | null>(null)

  const allActivities = useMemo(
    () => Array.from(activities.values()),
    [activities]
  )

  const globalTimeRange: TimeRange = useMemo(() => {
    let start = Infinity
    let end = -Infinity

    for (const activity of allActivities) {
      for (const track of activity.tracks) {
        for (const segment of track.segments) {
          for (const point of segment.points) {
            if (point.timestamp > 0) {
              if (point.timestamp < start) start = point.timestamp
              if (point.timestamp > end) end = point.timestamp
            }
          }
        }
      }
    }

    return { start: isFinite(start) ? start : 0, end: isFinite(end) ? end : 1 }
  }, [allActivities])

  if (allActivities.length === 0) {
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

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-3 py-1.5">
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t('gpxEditor.panels.timeline.title')}
        </h3>
      </div>
      <div className="relative flex-1 overflow-y-auto p-2 space-y-1">
        <TimelineCursor cursorTime={cursorTime} timeRange={globalTimeRange} />

        {allActivities.map(activity =>
          activity.tracks.map(track => (
            <TimelineTrack
              key={`${activity.id}-${track.id}`}
              track={track}
              activityName={activity.name}
              activityId={activity.id}
              timeRange={globalTimeRange}
              selection={selection}
              isActive={activity.id === activeFileId}
              onSelect={(range, segmentId) => {
                setSelection({
                  activityId: activity.id,
                  trackId: track.id,
                  segmentId,
                  range,
                })
              }}
              onCloseGap={closeGap}
            />
          ))
        )}
      </div>
    </div>
  )
}
