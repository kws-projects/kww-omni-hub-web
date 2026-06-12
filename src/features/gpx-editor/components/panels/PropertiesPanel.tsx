import { Info } from 'lucide-react'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

import { useEditorStore } from '../../hooks/useEditorStore'
import { convertDistance, convertElevation } from '../../utils/units'

export function PropertiesPanel() {
  const { t } = useTranslation()
  const { activities, activeFileId, selection, unitSystem } = useEditorStore()

  const activeActivity = activeFileId ? activities.get(activeFileId) : undefined

  const stats = useMemo(() => {
    if (!activeActivity) return null

    const allPoints = activeActivity.tracks.flatMap(trk =>
      trk.segments.flatMap(seg => seg.points)
    )
    if (allPoints.length === 0) return null

    const timestamps = allPoints.map(p => p.timestamp).filter(t => t > 0)
    const elevations = allPoints
      .map(p => p.ele)
      .filter((e): e is number => e !== undefined)
    const heartRates = allPoints
      .map(p => p.heartRate)
      .filter((h): h is number => h !== undefined)
    const powers = allPoints
      .map(p => p.power)
      .filter((p): p is number => p !== undefined)

    const duration =
      timestamps.length >= 2
        ? timestamps[timestamps.length - 1] - timestamps[0]
        : 0

    const totalDistance = allPoints[allPoints.length - 1]?.distance ?? 0

    return {
      name: activeActivity.name,
      sport: activeActivity.metadata.sport,
      pointCount: allPoints.length,
      trackCount: activeActivity.tracks.length,
      segmentCount: activeActivity.tracks.reduce(
        (s, trk) => s + trk.segments.length,
        0
      ),
      duration,
      totalDistance,
      eleMin: elevations.length > 0 ? Math.min(...elevations) : undefined,
      eleMax: elevations.length > 0 ? Math.max(...elevations) : undefined,
      hrAvg:
        heartRates.length > 0
          ? Math.round(
              heartRates.reduce((a, b) => a + b, 0) / heartRates.length
            )
          : undefined,
      hrMax: heartRates.length > 0 ? Math.max(...heartRates) : undefined,
      powerAvg:
        powers.length > 0
          ? Math.round(powers.reduce((a, b) => a + b, 0) / powers.length)
          : undefined,
      powerMax: powers.length > 0 ? Math.max(...powers) : undefined,
      sourceFormat: activeActivity.sourceFormat,
    }
  }, [activeActivity])

  const selectedPointInfo = useMemo(() => {
    if (!selection || !activeActivity) return null

    const track = activeActivity.tracks.find(
      trk => trk.id === selection.trackId
    )
    if (!track) return null
    const segment = track.segments.find(seg => seg.id === selection.segmentId)
    if (!segment) return null

    const points = segment.points.filter(
      p =>
        p.timestamp >= selection.range.start &&
        p.timestamp <= selection.range.end
    )
    if (points.length === 0) return null

    return {
      pointCount: points.length,
      startTime: points[0].timestamp,
      endTime: points[points.length - 1].timestamp,
      startEle: points[0].ele,
      endEle: points[points.length - 1].ele,
    }
  }, [selection, activeActivity])

  if (!activeActivity || !stats) {
    return (
      <div className="flex h-full flex-col">
        <div className="border-b px-3 py-2">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {t('gpxEditor.panels.properties.title')}
          </h3>
        </div>
        <div className="flex flex-1 items-center justify-center p-4">
          <div className="text-center">
            <Info className="mx-auto mb-2 size-6 text-muted-foreground/40" />
            <p className="text-xs text-muted-foreground">
              {t('gpxEditor.panels.properties.placeholder')}
            </p>
          </div>
        </div>
      </div>
    )
  }

  const dist = convertDistance(stats.totalDistance, unitSystem)

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b px-3 py-2">
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t('gpxEditor.panels.properties.title')}
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
        {/* File Info */}
        <section>
          <h4 className="mb-1.5 text-[11px] font-semibold text-foreground uppercase tracking-wider">
            {t('gpxEditor.properties.fileInfo')}
          </h4>
          <div className="space-y-1">
            <PropertyRow
              label={t('gpxEditor.properties.name')}
              value={stats.name}
            />
            {stats.sport && (
              <PropertyRow
                label={t('gpxEditor.properties.sport')}
                value={stats.sport}
              />
            )}
            <PropertyRow
              label={t('gpxEditor.properties.format')}
              value={stats.sourceFormat.toUpperCase()}
            />
            <PropertyRow
              label={t('gpxEditor.properties.points')}
              value={stats.pointCount.toLocaleString()}
            />
            <PropertyRow
              label={t('gpxEditor.properties.tracks')}
              value={`${stats.trackCount} / ${stats.segmentCount} seg`}
            />
          </div>
        </section>

        {/* Activity Stats */}
        <section>
          <h4 className="mb-1.5 text-[11px] font-semibold text-foreground uppercase tracking-wider">
            {t('gpxEditor.properties.stats')}
          </h4>
          <div className="space-y-1">
            {stats.duration > 0 && (
              <PropertyRow
                label={t('gpxEditor.properties.duration')}
                value={formatDuration(stats.duration)}
              />
            )}
            {stats.totalDistance > 0 && (
              <PropertyRow
                label={t('gpxEditor.properties.distance')}
                value={`${dist.value.toFixed(1)} ${dist.unit}`}
              />
            )}
            {stats.eleMin !== undefined && stats.eleMax !== undefined && (
              <PropertyRow
                label={t('gpxEditor.properties.elevation')}
                value={`${convertElevation(stats.eleMin, unitSystem).value.toFixed(0)} – ${convertElevation(stats.eleMax, unitSystem).value.toFixed(0)} ${convertElevation(0, unitSystem).unit}`}
              />
            )}
            {stats.hrAvg !== undefined && (
              <PropertyRow
                label={t('gpxEditor.properties.heartRate')}
                value={`${stats.hrAvg} / ${stats.hrMax} bpm`}
              />
            )}
            {stats.powerAvg !== undefined && (
              <PropertyRow
                label={t('gpxEditor.properties.power')}
                value={`${stats.powerAvg} / ${stats.powerMax} W`}
              />
            )}
          </div>
        </section>

        {/* Selection Info */}
        {selectedPointInfo && (
          <section>
            <h4 className="mb-1.5 text-[11px] font-semibold text-foreground uppercase tracking-wider">
              {t('gpxEditor.properties.selection')}
            </h4>
            <div className="space-y-1">
              <PropertyRow
                label={t('gpxEditor.properties.selectedPoints')}
                value={selectedPointInfo.pointCount.toLocaleString()}
              />
              <PropertyRow
                label={t('gpxEditor.properties.duration')}
                value={formatDuration(
                  selectedPointInfo.endTime - selectedPointInfo.startTime
                )}
              />
              {selectedPointInfo.startEle !== undefined &&
                selectedPointInfo.endEle !== undefined && (
                  <PropertyRow
                    label={t('gpxEditor.properties.elevChange')}
                    value={`${convertElevation(selectedPointInfo.endEle - selectedPointInfo.startEle, unitSystem).value.toFixed(0)} ${convertElevation(0, unitSystem).unit}`}
                  />
                )}
            </div>
          </section>
        )}

        {/* Unit System */}
        <section>
          <h4 className="mb-1.5 text-[11px] font-semibold text-foreground uppercase tracking-wider">
            {t('gpxEditor.properties.settings')}
          </h4>
          <UnitSystemToggle />
        </section>
      </div>
    </div>
  )
}

function PropertyRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-[11px] text-muted-foreground truncate">
        {label}
      </span>
      <span className="text-[11px] font-medium text-foreground text-right">
        {value}
      </span>
    </div>
  )
}

function UnitSystemToggle() {
  const { t } = useTranslation()
  const { unitSystem, setUnitSystem } = useEditorStore()

  return (
    <div className="flex items-center gap-1 rounded-md border p-0.5">
      <button
        onClick={() => setUnitSystem('metric')}
        className={`flex-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
          unitSystem === 'metric'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        {t('gpxEditor.properties.metric')}
      </button>
      <button
        onClick={() => setUnitSystem('imperial')}
        className={`flex-1 rounded px-2 py-1 text-[11px] font-medium transition-colors ${
          unitSystem === 'imperial'
            ? 'bg-primary text-primary-foreground'
            : 'text-muted-foreground hover:text-foreground'
        }`}
      >
        {t('gpxEditor.properties.imperial')}
      </button>
    </div>
  )
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${hours}h ${minutes.toString().padStart(2, '0')}m`
  }
  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
}
