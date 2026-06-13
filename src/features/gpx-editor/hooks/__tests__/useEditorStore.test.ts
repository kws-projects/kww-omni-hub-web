import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'

import type { Activity } from '../../types/activity'
import { useEditorStore } from '../useEditorStore'

const createMockActivity = (overrides?: Partial<Activity>): Activity => ({
  id: 'activity-1',
  name: 'Test Activity',
  sourceFormat: 'fit',
  metadata: { startTime: 1000, endTime: 5000 },
  tracks: [
    {
      id: 'trk-0',
      name: 'Track 1',
      segments: [
        {
          id: 'seg-0',
          points: [
            {
              timestamp: 1000,
              lat: 25.0,
              lon: 121.5,
              ele: 100,
              heartRate: 150,
              power: 200,
              speed: 3.5,
              legSpringStiffness: 10.5,
              formPower: 45,
            },
            {
              timestamp: 2000,
              lat: 25.001,
              lon: 121.501,
              ele: 102,
              heartRate: 155,
              power: 210,
              speed: 3.6,
              legSpringStiffness: 10.8,
              formPower: 47,
            },
            {
              timestamp: 3000,
              lat: 25.002,
              lon: 121.502,
              ele: 105,
              heartRate: 160,
              power: 220,
              speed: 3.7,
              legSpringStiffness: 11.0,
              formPower: 50,
            },
          ],
        },
      ],
    },
  ],
  ...overrides,
})

describe('useEditorStore', () => {
  beforeEach(() => {
    const { result } = renderHook(() => useEditorStore())
    act(() => {
      // Reset store state between tests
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
    void result
  })

  describe('deleteMetric', () => {
    it('removes specified metric from all track points', () => {
      const { result } = renderHook(() => useEditorStore())
      const activity = createMockActivity()

      act(() => {
        result.current.addFile({
          id: activity.id,
          name: activity.name,
          status: 'ready',
          progress: 100,
        })
        result.current.setActivity(activity.id, activity)
        result.current.setActiveFile(activity.id)
      })

      act(() => {
        result.current.deleteMetric('legSpringStiffness')
      })

      const updated = result.current.activities.get(activity.id)!
      const points = updated.tracks[0].segments[0].points

      for (const point of points) {
        expect(point.legSpringStiffness).toBeUndefined()
        // Other metrics should remain untouched
        expect(point.heartRate).toBeDefined()
        expect(point.power).toBeDefined()
        expect(point.formPower).toBeDefined()
      }
    })

    it('preserves other developer fields when deleting one', () => {
      const { result } = renderHook(() => useEditorStore())
      const activity = createMockActivity()

      act(() => {
        result.current.addFile({
          id: activity.id,
          name: activity.name,
          status: 'ready',
          progress: 100,
        })
        result.current.setActivity(activity.id, activity)
        result.current.setActiveFile(activity.id)
      })

      act(() => {
        result.current.deleteMetric('formPower')
      })

      const updated = result.current.activities.get(activity.id)!
      const points = updated.tracks[0].segments[0].points

      expect(points[0].formPower).toBeUndefined()
      expect(points[0].legSpringStiffness).toBe(10.5)
      expect(points[1].legSpringStiffness).toBe(10.8)
    })

    it('supports undo after deleteMetric', () => {
      const { result } = renderHook(() => useEditorStore())
      const activity = createMockActivity()

      act(() => {
        result.current.addFile({
          id: activity.id,
          name: activity.name,
          status: 'ready',
          progress: 100,
        })
        result.current.setActivity(activity.id, activity)
        result.current.setActiveFile(activity.id)
        // Push initial state for undo
        result.current.pushHistory()
      })

      act(() => {
        result.current.deleteMetric('legSpringStiffness')
      })

      expect(result.current.canUndo()).toBe(true)

      act(() => {
        result.current.undo()
      })

      const restored = result.current.activities.get(activity.id)!
      const points = restored.tracks[0].segments[0].points
      expect(points[0].legSpringStiffness).toBe(10.5)
    })

    it('does nothing when no active file', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.deleteMetric('heartRate')
      })

      // Should not throw, state unchanged
      expect(result.current.activities.size).toBe(0)
    })
  })

  describe('applyTrim', () => {
    it('removes points within selection range', () => {
      const { result } = renderHook(() => useEditorStore())
      const activity = createMockActivity()

      act(() => {
        result.current.addFile({
          id: activity.id,
          name: activity.name,
          status: 'ready',
          progress: 100,
        })
        result.current.setActivity(activity.id, activity)
        result.current.setActiveFile(activity.id)
        result.current.pushHistory()
        result.current.setSelection({
          activityId: activity.id,
          trackId: 'trk-0',
          segmentId: 'seg-0',
          range: { start: 1500, end: 2500 },
        })
      })

      act(() => {
        result.current.applyTrim()
      })

      const updated = result.current.activities.get(activity.id)!
      const allPoints = updated.tracks.flatMap(t =>
        t.segments.flatMap(s => s.points)
      )
      // Point at timestamp 2000 should be removed
      expect(allPoints.find(p => p.timestamp === 2000)).toBeUndefined()
      expect(result.current.selection).toBeNull()
    })
  })
})
