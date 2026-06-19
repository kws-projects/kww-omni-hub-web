import { useTheme } from '@/app/providers/ThemeContext'
import { useCallback, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Area,
  Brush,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceArea,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { TrackPoint } from '../../types/activity'
import type { TimeRange } from '../../types/editor'
import type { UnitSystem } from '../../types/editor'
import { lttbDownsample } from '../../utils/downsample'
import { movingAverage } from '../../utils/smoothing'
import {
  convertElevation,
  convertSpeed,
  convertTemperature,
} from '../../utils/units'
import type { SeriesConfig } from './ChartControls'

const CHART_POINT_LIMIT = 2000

interface SensorChartProps {
  points: TrackPoint[]
  enabledSeries: SeriesConfig[]
  smoothing: number
  unitSystem: UnitSystem
  selectable?: boolean
  selection?: TimeRange | null
  onSelectionChange?: (range: TimeRange | null) => void
  onHover?: (
    point: { lat: number; lon: number; timestamp: number } | null
  ) => void
}

export function SensorChart({
  points,
  enabledSeries,
  smoothing,
  unitSystem,
  selectable = false,
  selection,
  onSelectionChange,
  onHover,
}: SensorChartProps) {
  const { t } = useTranslation()
  const { resolvedTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'
  const [dragStart, setDragStart] = useState<number | null>(null)
  const [dragEnd, setDragEnd] = useState<number | null>(null)
  const isDragging = useRef(false)

  const chartData = useMemo(() => {
    if (points.length === 0) return []

    const downsampled = lttbDownsample(
      points,
      CHART_POINT_LIMIT,
      p => p.timestamp,
      p => p.ele ?? 0
    )

    const activeSeries = enabledSeries.filter(s => s.enabled)
    if (activeSeries.length === 0) return []

    const smoothedData: Record<string, number[]> = {}
    for (const series of activeSeries) {
      const raw = downsampled.map(p => (p[series.key] as number) ?? 0)
      smoothedData[series.key] =
        smoothing > 1 ? movingAverage(raw, smoothing) : raw
    }

    return downsampled.map((p, i) => {
      const entry: Record<string, number> = {
        timestamp: p.timestamp,
        distance: p.distance ?? 0,
      }
      for (const series of activeSeries) {
        entry[series.key] = smoothedData[series.key][i]
      }
      return entry
    })
  }, [points, enabledSeries, smoothing])

  const activeSeries = enabledSeries.filter(s => s.enabled)
  const elevationSeries = activeSeries.find(s => s.key === 'ele')
  const otherSeries = activeSeries.filter(s => s.key !== 'ele')

  // Build a timestamp→point lookup for hover
  const pointsByTimestamp = useMemo(() => {
    const map = new Map<number, TrackPoint>()
    for (const p of points) {
      map.set(p.timestamp, p)
    }
    return map
  }, [points])

  const handleMouseDown = useCallback(
    (e: { activeLabel?: string | number }) => {
      if (!selectable || !e.activeLabel) return
      const ts = Number(e.activeLabel)
      isDragging.current = true
      setDragStart(ts)
      setDragEnd(null)
      onSelectionChange?.(null)
    },
    [selectable, onSelectionChange]
  )

  const handleMouseMove = useCallback(
    (e: { activeLabel?: string | number }) => {
      if (e.activeLabel) {
        const ts = Number(e.activeLabel)
        const point = pointsByTimestamp.get(ts)
        if (
          point &&
          point.lat !== undefined &&
          point.lon !== undefined &&
          isFinite(point.lat) &&
          isFinite(point.lon)
        ) {
          onHover?.({ lat: point.lat, lon: point.lon, timestamp: ts })
        }
      }
      if (!isDragging.current || !e.activeLabel) return
      setDragEnd(Number(e.activeLabel))
    },
    [pointsByTimestamp, onHover]
  )

  const handleMouseUp = useCallback(() => {
    if (!isDragging.current || dragStart === null || dragEnd === null) {
      isDragging.current = false
      setDragStart(null)
      setDragEnd(null)
      return
    }
    isDragging.current = false

    const start = Math.min(dragStart, dragEnd)
    const end = Math.max(dragStart, dragEnd)
    if (end - start > 0) {
      onSelectionChange?.({ start, end })
    }
    setDragStart(null)
    setDragEnd(null)
  }, [dragStart, dragEnd, onSelectionChange])

  const handleMouseLeave = useCallback(() => {
    onHover?.(null)
    if (isDragging.current) {
      handleMouseUp()
    }
  }, [onHover, handleMouseUp])

  const selectionStart =
    selection?.start ??
    (dragStart !== null && dragEnd !== null
      ? Math.min(dragStart, dragEnd)
      : null)
  const selectionEnd =
    selection?.end ??
    (dragStart !== null && dragEnd !== null
      ? Math.max(dragStart, dragEnd)
      : null)

  if (chartData.length === 0) return null

  return (
    <ResponsiveContainer width="100%" height="100%">
      <ComposedChart
        data={chartData}
        margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
        onMouseDown={selectable ? handleMouseDown : undefined}
        onMouseMove={handleMouseMove}
        onMouseUp={selectable ? handleMouseUp : undefined}
        onMouseLeave={handleMouseLeave}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="var(--border)"
          opacity={0.5}
        />
        <XAxis
          dataKey="timestamp"
          type="number"
          domain={['dataMin', 'dataMax']}
          tickFormatter={formatTimestamp}
          stroke="var(--muted-foreground)"
          fontSize={10}
          tick={{ fill: 'var(--muted-foreground)' }}
        />
        {activeSeries.map((series, idx) => (
          <YAxis
            key={series.key}
            yAxisId={series.key}
            orientation={idx % 2 === 0 ? 'left' : 'right'}
            stroke={series.color}
            fontSize={10}
            tick={{ fill: series.color }}
            width={40}
          />
        ))}
        <Tooltip
          content={({ payload, label }) => (
            <ChartTooltip
              payload={payload as ChartTooltipProps['payload']}
              label={label}
              series={activeSeries}
              unitSystem={unitSystem}
              t={t}
            />
          )}
        />
        {selectionStart !== null && selectionEnd !== null && (
          <ReferenceArea
            x1={selectionStart}
            x2={selectionEnd}
            yAxisId={activeSeries[0]?.key}
            fill={
              isDark ? 'rgba(99, 102, 241, 0.35)' : 'rgba(99, 102, 241, 0.15)'
            }
            stroke={
              isDark ? 'rgba(129, 140, 248, 0.8)' : 'rgba(99, 102, 241, 0.5)'
            }
            strokeWidth={1.5}
          />
        )}
        {elevationSeries && (
          <Area
            yAxisId="ele"
            type="monotone"
            dataKey="ele"
            stroke={
              isDark ? 'rgba(156, 163, 175, 0.5)' : 'rgba(156, 163, 175, 0.2)'
            }
            strokeWidth={1}
            fill={
              isDark ? 'rgba(156, 163, 175, 0.15)' : 'rgba(209, 213, 219, 0.3)'
            }
            dot={false}
            isAnimationActive={false}
          />
        )}
        {otherSeries.map(series => (
          <Line
            key={series.key}
            yAxisId={series.key}
            type="monotone"
            dataKey={series.key}
            stroke={series.color}
            dot={false}
            strokeWidth={1.5}
            isAnimationActive={false}
          />
        ))}
        <Brush
          dataKey="timestamp"
          height={24}
          stroke="hsl(var(--border))"
          fill="hsl(var(--muted))"
          tickFormatter={formatTimestamp}
          travellerWidth={8}
          className="recharts-brush-themed"
        />
      </ComposedChart>
    </ResponsiveContainer>
  )
}

interface ChartTooltipProps {
  payload:
    | readonly { dataKey?: unknown; value?: unknown; color?: string }[]
    | undefined
  label: unknown
  series: SeriesConfig[]
  unitSystem: UnitSystem
  t: (key: string) => string
}

function ChartTooltip({
  payload,
  label,
  series,
  unitSystem,
  t,
}: ChartTooltipProps) {
  if (!payload || payload.length === 0) return null

  return (
    <div className="rounded-md border bg-popover px-3 py-2 text-[11px] shadow-md">
      <p className="mb-1 text-muted-foreground">
        {formatTimestamp(Number(label))}
      </p>
      {payload.map((entry, idx) => {
        const key = String(entry.dataKey ?? '')
        const config = series.find(s => s.key === key)
        if (!config) return null

        const { displayValue, unit } = formatSeriesValue(
          key,
          Number(entry.value ?? 0),
          unitSystem
        )
        const displayLabel = config.labelKey.startsWith('dynamic:')
          ? formatDynamicLabel(config.labelKey.replace('dynamic:', ''))
          : t(config.labelKey)

        return (
          <div key={idx} className="flex items-center gap-2">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-muted-foreground">{displayLabel}:</span>
            <span className="font-medium">
              {displayValue} {unit}
            </span>
          </div>
        )
      })}
    </div>
  )
}

function formatDynamicLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, c => c.toUpperCase())
    .trim()
}

function formatSeriesValue(
  key: string,
  rawValue: number,
  unitSystem: UnitSystem
): { displayValue: string; unit: string } {
  switch (key) {
    case 'ele': {
      const conv = convertElevation(rawValue, unitSystem)
      return { displayValue: conv.value.toFixed(1), unit: conv.unit }
    }
    case 'speed': {
      const conv = convertSpeed(rawValue, unitSystem)
      return { displayValue: conv.value.toFixed(1), unit: conv.unit }
    }
    case 'temperature': {
      const conv = convertTemperature(rawValue, unitSystem)
      return { displayValue: conv.value.toFixed(1), unit: conv.unit }
    }
    case 'heartRate':
      return { displayValue: Math.round(rawValue).toString(), unit: 'bpm' }
    case 'power':
      return { displayValue: Math.round(rawValue).toString(), unit: 'W' }
    case 'cadence':
      return { displayValue: Math.round(rawValue).toString(), unit: 'rpm' }
    default:
      return { displayValue: rawValue.toFixed(1), unit: '' }
  }
}

function formatTimestamp(ts: number): string {
  if (!ts) return ''
  const date = new Date(ts)
  return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}
