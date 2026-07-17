import '@/i18n/config'

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import type { SeriesConfig } from '../ChartControls'
import { ChartControls } from '../ChartControls'

const series: SeriesConfig[] = [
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
    enabled: false,
  },
]

describe('ChartControls', () => {
  it('toggles series and updates smoothing', () => {
    const onToggleSeries = vi.fn()
    const onSmoothingChange = vi.fn()

    render(
      <ChartControls
        series={series}
        onToggleSeries={onToggleSeries}
        smoothing={10}
        onSmoothingChange={onSmoothingChange}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Elevation/i }))
    expect(onToggleSeries).toHaveBeenCalledWith('ele')

    const slider = screen.getByRole('slider')
    fireEvent.change(slider, { target: { value: '30' } })
    expect(onSmoothingChange).toHaveBeenCalledWith(30)
    expect(screen.getByText('10')).toBeInTheDocument()
  })

  it('uses formatLabel when provided', () => {
    render(
      <ChartControls
        series={series}
        onToggleSeries={vi.fn()}
        smoothing={1}
        onSmoothingChange={vi.fn()}
        formatLabel={s => `Custom ${s.key}`}
      />
    )

    expect(
      screen.getByRole('button', { name: 'Custom ele' })
    ).toBeInTheDocument()
  })
})
