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

function setupWithActivity(activity?: Activity) {
  const a = activity ?? createMockActivity()
  const { result } = renderHook(() => useEditorStore())
  act(() => {
    result.current.addFile({
      id: a.id,
      name: a.name,
      status: 'ready',
      progress: 100,
    })
    result.current.setActivity(a.id, a)
    result.current.setActiveFile(a.id)
  })
  return result
}

describe('useEditorStore', () => {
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

  describe('file management', () => {
    it('adds a file and sets it as active when no other file is active', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.addFile({
          id: 'file-1',
          name: 'run.fit',
          status: 'loading',
          progress: 0,
        })
      })

      expect(result.current.files).toHaveLength(1)
      expect(result.current.activeFileId).toBe('file-1')
    })

    it('does not change active file when adding a second file', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.addFile({
          id: 'file-1',
          name: 'run1.fit',
          status: 'ready',
          progress: 100,
        })
        result.current.addFile({
          id: 'file-2',
          name: 'run2.fit',
          status: 'ready',
          progress: 100,
        })
      })

      expect(result.current.files).toHaveLength(2)
      expect(result.current.activeFileId).toBe('file-1')
    })

    it('removes a file and cleans up its activity', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.removeFile('activity-1')
      })

      expect(result.current.files).toHaveLength(0)
      expect(result.current.activities.size).toBe(0)
      expect(result.current.activeFileId).toBeNull()
    })

    it('switches active file to next when active is removed', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.addFile({
          id: 'f1',
          name: 'a.fit',
          status: 'ready',
          progress: 100,
        })
        result.current.addFile({
          id: 'f2',
          name: 'b.fit',
          status: 'ready',
          progress: 100,
        })
        result.current.setActiveFile('f1')
      })

      act(() => {
        result.current.removeFile('f1')
      })

      expect(result.current.activeFileId).toBe('f2')
    })

    it('updates file progress', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.addFile({
          id: 'f1',
          name: 'test.fit',
          status: 'loading',
          progress: 0,
        })
        result.current.updateFileProgress('f1', 50)
      })

      expect(result.current.files[0].progress).toBe(50)
    })

    it('sets file ready status', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.addFile({
          id: 'f1',
          name: 'test.fit',
          status: 'loading',
          progress: 0,
        })
        result.current.setFileReady('f1')
      })

      expect(result.current.files[0].status).toBe('ready')
      expect(result.current.files[0].progress).toBe(100)
    })

    it('sets file error status', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.addFile({
          id: 'f1',
          name: 'test.fit',
          status: 'loading',
          progress: 0,
        })
        result.current.setFileError('f1', 'Parse failed')
      })

      expect(result.current.files[0].status).toBe('error')
      expect(result.current.files[0].error).toBe('Parse failed')
    })
  })

  describe('tool and selection management', () => {
    it('sets active tool', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.setActiveTool('trim')
      })

      expect(result.current.activeTool).toBe('trim')
    })

    it('sets and clears selection', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.setSelection({
          activityId: 'a',
          trackId: 't',
          segmentId: 's',
          range: { start: 1000, end: 2000 },
        })
      })

      expect(result.current.selection).not.toBeNull()
      expect(result.current.selection!.range.start).toBe(1000)

      act(() => {
        result.current.setSelection(null)
      })

      expect(result.current.selection).toBeNull()
    })

    it('persists unit system to localStorage', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.setUnitSystem('imperial')
      })

      expect(result.current.unitSystem).toBe('imperial')
      expect(localStorage.getItem('unit-system')).toBe('imperial')
    })
  })

  describe('deleteMetric', () => {
    it('removes specified metric from all track points', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.deleteMetric('legSpringStiffness')
      })

      const updated = result.current.activities.get('activity-1')!
      const points = updated.tracks[0].segments[0].points

      for (const point of points) {
        expect(point.legSpringStiffness).toBeUndefined()
        expect(point.heartRate).toBeDefined()
        expect(point.power).toBeDefined()
        expect(point.formPower).toBeDefined()
      }
    })

    it('preserves other developer fields when deleting one', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.deleteMetric('formPower')
      })

      const updated = result.current.activities.get('activity-1')!
      const points = updated.tracks[0].segments[0].points

      expect(points[0].formPower).toBeUndefined()
      expect(points[0].legSpringStiffness).toBe(10.5)
      expect(points[1].legSpringStiffness).toBe(10.8)
    })

    it('supports undo after deleteMetric', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.pushHistory()
      })

      act(() => {
        result.current.deleteMetric('legSpringStiffness')
      })

      expect(result.current.canUndo()).toBe(true)

      act(() => {
        result.current.undo()
      })

      const restored = result.current.activities.get('activity-1')!
      const points = restored.tracks[0].segments[0].points
      expect(points[0].legSpringStiffness).toBe(10.5)
    })

    it('does nothing when no active file', () => {
      const { result } = renderHook(() => useEditorStore())

      act(() => {
        result.current.deleteMetric('heartRate')
      })

      expect(result.current.activities.size).toBe(0)
    })
  })

  describe('applyTrim', () => {
    it('removes points within selection range and clears selection', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.pushHistory()
        result.current.setSelection({
          activityId: 'activity-1',
          trackId: 'trk-0',
          segmentId: 'seg-0',
          range: { start: 1500, end: 2500 },
        })
      })

      act(() => {
        result.current.applyTrim()
      })

      const updated = result.current.activities.get('activity-1')!
      const allPoints = updated.tracks.flatMap(t =>
        t.segments.flatMap(s => s.points)
      )
      expect(allPoints.find(p => p.timestamp === 2000)).toBeUndefined()
      expect(result.current.selection).toBeNull()
    })

    it('does nothing when no selection', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.applyTrim()
      })

      const activity = result.current.activities.get('activity-1')!
      expect(activity.tracks[0].segments[0].points).toHaveLength(3)
    })
  })

  describe('applySplit', () => {
    it('splits segment at selection start and clears selection', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.pushHistory()
        result.current.setSelection({
          activityId: 'activity-1',
          trackId: 'trk-0',
          segmentId: 'seg-0',
          range: { start: 2000, end: 2500 },
        })
      })

      act(() => {
        result.current.applySplit()
      })

      const updated = result.current.activities.get('activity-1')!
      expect(updated.tracks[0].segments).toHaveLength(2)
      expect(result.current.selection).toBeNull()
    })
  })

  describe('undo/redo', () => {
    it('undo restores previous state', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.pushHistory()
        result.current.setSelection({
          activityId: 'activity-1',
          trackId: 'trk-0',
          segmentId: 'seg-0',
          range: { start: 1500, end: 2500 },
        })
      })

      act(() => {
        result.current.applyTrim()
      })

      act(() => {
        result.current.undo()
      })

      const restored = result.current.activities.get('activity-1')!
      expect(restored.tracks[0].segments[0].points).toHaveLength(3)
    })

    it('redo advances history index forward', () => {
      const result = setupWithActivity()

      act(() => {
        result.current.pushHistory()
      })

      // Delete a metric to create a second history entry
      act(() => {
        result.current.deleteMetric('formPower')
      })

      // Now undo back to before deleteMetric
      act(() => {
        result.current.undo()
      })

      const restored = result.current.activities.get('activity-1')!
      expect(restored.tracks[0].segments[0].points[0].formPower).toBe(45)

      // Redo goes forward in history
      act(() => {
        result.current.redo()
      })

      // After redo, we're at the pre-delete snapshot (history stores pre-modification state)
      expect(result.current.canRedo()).toBe(false)
    })

    it('canUndo returns false with no history', () => {
      const { result } = renderHook(() => useEditorStore())
      expect(result.current.canUndo()).toBe(false)
    })

    it('canRedo returns false at latest state', () => {
      const { result } = renderHook(() => useEditorStore())
      expect(result.current.canRedo()).toBe(false)
    })
  })
})
