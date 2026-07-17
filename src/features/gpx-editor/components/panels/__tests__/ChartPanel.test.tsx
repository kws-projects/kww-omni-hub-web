import '@/i18n/config'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createTestActivity } from '../../../__tests__/helpers/activity'
import { useEditorStore } from '../../../hooks/useEditorStore'
import { ChartPanel } from '../ChartPanel'

vi.mock('../../chart/SensorChart', () => ({
  SensorChart: ({
    onSelectionChange,
    onHover,
  }: {
    onSelectionChange?: (range: { start: number; end: number } | null) => void
    onHover?: (point: unknown) => void
  }) => (
    <div>
      <button
        type="button"
        onClick={() => onSelectionChange?.({ start: 1500, end: 2500 })}
      >
        set-selection
      </button>
      <button type="button" onClick={() => onHover?.(null)}>
        clear-hover
      </button>
    </div>
  ),
}))

describe('ChartPanel', () => {
  beforeEach(() => {
    act(() => {
      useEditorStore.setState({
        files: [],
        activeFileId: null,
        activities: new Map(),
        activeTool: 'select',
        selection: null,
        history: [],
        historyIndex: -1,
        hoveredPoint: null,
      })
    })
  })

  it('shows placeholder when no activity is loaded', () => {
    render(<ChartPanel />)
    expect(
      screen.getByText(/Sensor data chart will appear here/i)
    ).toBeInTheDocument()
  })

  it('renders controls and updates selection from the chart', () => {
    const activity = createTestActivity()
    act(() => {
      useEditorStore.setState({
        activeFileId: activity.id,
        activities: new Map([[activity.id, activity]]),
        files: [
          {
            id: activity.id,
            name: 'run.gpx',
            status: 'ready',
            progress: 100,
          },
        ],
      })
    })

    render(<ChartPanel />)

    expect(
      screen.getByRole('button', { name: /Elevation/i })
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Elevation/i }))

    fireEvent.click(screen.getByRole('button', { name: 'set-selection' }))
    expect(useEditorStore.getState().selection).toMatchObject({
      activityId: activity.id,
      trackId: 'trk-0',
      segmentId: 'seg-0',
      range: { start: 1500, end: 2500 },
    })

    fireEvent.click(screen.getByRole('button', { name: 'clear-hover' }))
    expect(useEditorStore.getState().hoveredPoint).toBeNull()
  })
})
