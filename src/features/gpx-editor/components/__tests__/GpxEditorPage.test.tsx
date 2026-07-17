import '@/i18n/config'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { createTestActivity } from '../../__tests__/helpers/activity'
import { useEditorStore } from '../../hooks/useEditorStore'
import GpxEditorPage from '../GpxEditorPage'

const parseFiles = vi.fn()

vi.mock('../../hooks/useFileParser', () => ({
  useFileParser: () => ({
    parseFiles,
    parseFile: vi.fn(),
  }),
}))

vi.mock('../../hooks/useFileExporter', () => ({
  useFileExporter: () => ({
    exportActive: vi.fn(),
    exportAll: vi.fn(),
  }),
}))

vi.mock('../panels/MapPanel', () => ({
  MapPanel: () => <div data-testid="map-panel" />,
}))

vi.mock('../panels/ChartPanel', () => ({
  ChartPanel: () => <div data-testid="chart-panel" />,
}))

vi.mock('../panels/TimelinePanel', () => ({
  TimelinePanel: () => <div data-testid="timeline-panel" />,
}))

vi.mock('../panels/PropertiesPanel', () => ({
  PropertiesPanel: () => <div data-testid="properties-panel" />,
}))

vi.mock('../panels/FileListPanel', () => ({
  FileListPanel: () => <div data-testid="file-list-panel" />,
}))

vi.mock('../ui/ResizeHandle', () => ({
  ResizeHandle: () => <div data-testid="resize-handle" />,
}))

vi.mock('react-resizable-panels', () => ({
  Group: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="panel-group">{children}</div>
  ),
  Panel: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="panel">{children}</div>
  ),
}))

describe('GpxEditorPage', () => {
  beforeEach(() => {
    parseFiles.mockClear()
    act(() => {
      useEditorStore.setState({
        files: [],
        activeFileId: null,
        activities: new Map(),
        activeTool: 'select',
        selection: null,
        history: [],
        historyIndex: -1,
      })
    })
  })

  it('renders empty state when no files are loaded', () => {
    render(<GpxEditorPage />)
    expect(
      screen.getByRole('heading', { name: /GPX \/ FIT Editor/i })
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Upload File/i })
    ).toBeInTheDocument()
  })

  it('renders editor panels when files exist and handles tool shortcuts', () => {
    const activity = createTestActivity()
    act(() => {
      useEditorStore.setState({
        files: [
          {
            id: activity.id,
            name: 'run.gpx',
            status: 'ready',
            progress: 100,
          },
        ],
        activeFileId: activity.id,
        activities: new Map([[activity.id, activity]]),
      })
    })

    render(<GpxEditorPage />)

    expect(screen.getByTestId('map-panel')).toBeInTheDocument()
    expect(screen.getByTestId('chart-panel')).toBeInTheDocument()
    expect(screen.getByTestId('timeline-panel')).toBeInTheDocument()
    expect(screen.getByTestId('properties-panel')).toBeInTheDocument()
    expect(screen.getByTestId('file-list-panel')).toBeInTheDocument()

    fireEvent.keyDown(document, { key: 't' })
    expect(useEditorStore.getState().activeTool).toBe('trim')
  })

  it('accepts dropped gpx/fit files', () => {
    render(<GpxEditorPage />)

    const root = screen
      .getByRole('heading', { name: /GPX \/ FIT Editor/i })
      .closest('.relative')
    expect(root).toBeTruthy()

    const file = new File(['<gpx></gpx>'], 'run.gpx', {
      type: 'application/gpx+xml',
    })
    fireEvent.drop(root!, {
      dataTransfer: { files: [file] },
    })

    expect(parseFiles).toHaveBeenCalled()
  })
})
