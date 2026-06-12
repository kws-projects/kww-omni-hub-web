import type { TimeRange } from '../../types/editor'

interface TimelineCursorProps {
  cursorTime: number | null
  timeRange: TimeRange
}

export function TimelineCursor({ cursorTime, timeRange }: TimelineCursorProps) {
  if (cursorTime === null) return null

  const duration = timeRange.end - timeRange.start
  if (duration <= 0) return null

  const position = ((cursorTime - timeRange.start) / duration) * 100
  if (position < 0 || position > 100) return null

  return (
    <div
      className="absolute top-0 bottom-0 w-px bg-destructive/80 pointer-events-none z-10"
      style={{ left: `${position}%` }}
    >
      <div className="absolute -top-1 left-1/2 -translate-x-1/2 size-2 rounded-full bg-destructive" />
    </div>
  )
}
