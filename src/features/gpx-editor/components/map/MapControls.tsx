import * as SelectPrimitive from '@radix-ui/react-select'
import { Check, ChevronDown, Palette } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export type RouteColorMetric =
  | 'none'
  | 'heartRate'
  | 'speed'
  | 'elevation'
  | 'power'
  | 'cadence'

interface MapControlsProps {
  colorMetric: RouteColorMetric
  onColorMetricChange: (metric: RouteColorMetric) => void
}

const METRICS: { id: RouteColorMetric; labelKey: string; color: string }[] = [
  { id: 'none', labelKey: 'gpxEditor.map.colorNone', color: '#6366f1' },
  { id: 'heartRate', labelKey: 'gpxEditor.map.colorHR', color: '#ef4444' },
  { id: 'speed', labelKey: 'gpxEditor.map.colorSpeed', color: '#22c55e' },
  {
    id: 'elevation',
    labelKey: 'gpxEditor.map.colorElevation',
    color: '#84cc16',
  },
  { id: 'power', labelKey: 'gpxEditor.map.colorPower', color: '#7c3aed' },
  { id: 'cadence', labelKey: 'gpxEditor.map.colorCadence', color: '#06b6d4' },
]

export function MapControls({
  colorMetric,
  onColorMetricChange,
}: MapControlsProps) {
  const { t } = useTranslation()

  return (
    <div className="absolute top-2 right-2 z-10">
      <SelectPrimitive.Root
        value={colorMetric}
        onValueChange={v => onColorMetricChange(v as RouteColorMetric)}
      >
        <SelectPrimitive.Trigger className="inline-flex items-center gap-1.5 rounded-md border bg-background/90 px-2.5 py-1.5 text-[11px] font-medium text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-accent focus:outline-none focus:ring-1 focus:ring-primary">
          <Palette className="size-3 text-muted-foreground" />
          <SelectPrimitive.Value />
          <ChevronDown className="size-3 text-muted-foreground" />
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className="z-50 min-w-[140px] overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95"
          >
            <SelectPrimitive.Viewport className="p-1">
              {METRICS.map(m => (
                <SelectPrimitive.Item
                  key={m.id}
                  value={m.id}
                  className="relative flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-[11px] outline-none transition-colors hover:bg-accent focus:bg-accent data-[state=checked]:bg-accent"
                >
                  <span
                    className="size-2.5 rounded-full"
                    style={{ backgroundColor: m.color }}
                  />
                  <SelectPrimitive.ItemText>
                    {t(m.labelKey)}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="ml-auto">
                    <Check className="size-3" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  )
}
