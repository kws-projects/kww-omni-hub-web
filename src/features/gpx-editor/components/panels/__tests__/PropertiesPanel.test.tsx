import '@/i18n/config'

import { act, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { createTestActivity } from '../../../__tests__/helpers/activity'
import { useEditorStore } from '../../../hooks/useEditorStore'
import { PropertiesPanel } from '../PropertiesPanel'

describe('PropertiesPanel', () => {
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
        unitSystem: 'metric',
      })
    })
  })

  it('shows empty state without an active activity', () => {
    render(<PropertiesPanel />)
    expect(screen.getByText(/Properties/i)).toBeInTheDocument()
  })

  it('renders activity stats and selection details', () => {
    const activity = createTestActivity()
    act(() => {
      useEditorStore.setState({
        activeFileId: activity.id,
        activities: new Map([[activity.id, activity]]),
        selection: {
          activityId: activity.id,
          trackId: 'trk-0',
          segmentId: 'seg-0',
          range: { start: 1000, end: 2000 },
        },
      })
    })

    render(<PropertiesPanel />)

    expect(screen.getByText('Morning Run')).toBeInTheDocument()
    expect(screen.getByText(/3/)).toBeInTheDocument()
  })
})
