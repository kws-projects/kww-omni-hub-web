import { cn } from '@/lib/utils'
import { useTranslation } from 'react-i18next'

export interface SeriesConfig {
  key: string
  labelKey: string
  color: string
  enabled: boolean
}

interface ChartControlsProps {
  series: SeriesConfig[]
  onToggleSeries: (key: string) => void
  smoothing: number
  onSmoothingChange: (value: number) => void
  formatLabel?: (series: SeriesConfig) => string
}

export function ChartControls({
  series,
  onToggleSeries,
  smoothing,
  onSmoothingChange,
  formatLabel,
}: ChartControlsProps) {
  const { t } = useTranslation()

  const getLabel = (s: SeriesConfig) => {
    if (formatLabel) return formatLabel(s)
    return t(s.labelKey)
  }

  return (
    <div className="flex items-center gap-3 border-b px-3 py-1.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {series.map(s => (
          <button
            key={s.key}
            onClick={() => onToggleSeries(s.key)}
            className={cn(
              'inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors',
              s.enabled
                ? 'bg-opacity-15 text-foreground'
                : 'text-muted-foreground opacity-50'
            )}
            style={{
              backgroundColor: s.enabled ? `${s.color}20` : undefined,
              borderLeft: `3px solid ${s.enabled ? s.color : 'transparent'}`,
            }}
          >
            {getLabel(s)}
          </button>
        ))}
      </div>

      <div className="ml-auto flex items-center gap-2">
        <label className="text-[11px] text-muted-foreground whitespace-nowrap">
          {t('gpxEditor.chart.smoothing')}
        </label>
        <input
          type="range"
          min={1}
          max={50}
          value={smoothing}
          onChange={e => onSmoothingChange(parseInt(e.target.value))}
          className="h-1 w-32 cursor-pointer accent-primary"
        />
        <span className="text-[10px] tabular-nums text-muted-foreground w-5 text-right">
          {smoothing}
        </span>
      </div>
    </div>
  )
}
