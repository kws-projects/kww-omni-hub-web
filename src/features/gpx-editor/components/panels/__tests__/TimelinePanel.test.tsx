import '@/i18n/config'

import { act, fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import { createTestActivity } from '../../../__tests__/helpers/activity'
import { useEditorStore } from '../../../hooks/useEditorStore'
import { TimelinePanel } from '../TimelinePanel'

describe('TimelinePanel', () => {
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
      })
    })
  })

  it('shows empty state without points', () => {
    render(<TimelinePanel />)
    expect(
      screen.getByText(/Timeline will display track segments/i)
    ).toBeInTheDocument()
  })

  it('lists metrics and deletes one', () => {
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

    render(<TimelinePanel />)

    expect(screen.getByText(/Heart Rate/i)).toBeInTheDocument()

    const beforeKeys = Object.keys(
      useEditorStore.getState().activities.get(activity.id)!.tracks[0]
        .segments[0].points[0]
    )

    fireEvent.click(screen.getAllByTitle('Delete')[0])

    const afterKeys = Object.keys(
      useEditorStore.getState().activities.get(activity.id)!.tracks[0]
        .segments[0].points[0]
    )
    expect(afterKeys.length).toBeLessThan(beforeKeys.length)
  })
})
