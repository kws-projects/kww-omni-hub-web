import { create } from 'zustand'

import type { Activity } from '../types/activity'
import type {
  EditorTool,
  FileEntry,
  Selection,
  UnitSystem,
} from '../types/editor'
import {
  closeGap,
  mergeActivities,
  mergeTracks,
  splitAtSelection,
  trimSelection,
} from '../utils/editing'

interface HistoryEntry {
  activities: Map<string, Activity>
}

export interface HoveredPoint {
  lat: number
  lon: number
  timestamp: number
}

interface EditorState {
  files: FileEntry[]
  activeFileId: string | null
  activities: Map<string, Activity>
  activeTool: EditorTool
  selection: Selection | null
  unitSystem: UnitSystem
  hoveredPoint: HoveredPoint | null
  history: HistoryEntry[]
  historyIndex: number

  addFile: (file: FileEntry) => void
  removeFile: (id: string) => void
  setActiveFile: (id: string | null) => void
  updateFileProgress: (id: string, progress: number) => void
  setFileReady: (id: string) => void
  setFileError: (id: string, error: string) => void

  setActivity: (id: string, activity: Activity) => void
  removeActivity: (id: string) => void

  setActiveTool: (tool: EditorTool) => void
  setSelection: (selection: Selection | null) => void
  setUnitSystem: (system: UnitSystem) => void
  setHoveredPoint: (point: HoveredPoint | null) => void

  applyTrim: () => void
  applySplit: () => void
  applyMerge: (trackIds: string[]) => void
  closeGap: (trackId: string, afterSegmentIndex: number) => void
  mergeFiles: (fileIds: string[]) => void
  deleteMetric: (metricKey: string) => void

  pushHistory: () => void
  undo: () => void
  redo: () => void
  canUndo: () => boolean
  canRedo: () => boolean
}

const MAX_HISTORY = 50

const getStoredUnitSystem = (): UnitSystem => {
  const stored = localStorage.getItem('unit-system')
  return stored === 'imperial' ? 'imperial' : 'metric'
}

export const useEditorStore = create<EditorState>((set, get) => {
  if (import.meta.env.DEV) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    ;(window as any).__editorStore = { getState: get, setState: set }
  }
  return {
    files: [],
    activeFileId: null,
    activities: new Map(),
    activeTool: 'select',
    selection: null,
    unitSystem: getStoredUnitSystem(),
    hoveredPoint: null,
    history: [],
    historyIndex: -1,

    addFile: file =>
      set(state => {
        const files = [...state.files, file]
        const activeFileId = state.activeFileId ?? file.id
        return { files, activeFileId }
      }),

    removeFile: id =>
      set(state => {
        const files = state.files.filter(f => f.id !== id)
        const activities = new Map(state.activities)
        activities.delete(id)
        const activeFileId =
          state.activeFileId === id
            ? (files[0]?.id ?? null)
            : state.activeFileId
        return { files, activities, activeFileId }
      }),

    setActiveFile: id => set({ activeFileId: id }),

    updateFileProgress: (id, progress) =>
      set(state => ({
        files: state.files.map(f => (f.id === id ? { ...f, progress } : f)),
      })),

    setFileReady: id =>
      set(state => ({
        files: state.files.map(f =>
          f.id === id ? { ...f, status: 'ready' as const, progress: 100 } : f
        ),
      })),

    setFileError: (id, error) =>
      set(state => ({
        files: state.files.map(f =>
          f.id === id ? { ...f, status: 'error' as const, error } : f
        ),
      })),

    setActivity: (id, activity) =>
      set(state => {
        const activities = new Map(state.activities)
        activities.set(id, activity)
        return { activities }
      }),

    removeActivity: id =>
      set(state => {
        const activities = new Map(state.activities)
        activities.delete(id)
        return { activities }
      }),

    setActiveTool: tool => set({ activeTool: tool }),
    setSelection: selection => set({ selection }),
    setHoveredPoint: point => set({ hoveredPoint: point }),

    setUnitSystem: system => {
      localStorage.setItem('unit-system', system)
      set({ unitSystem: system })
    },

    applyTrim: () => {
      const state = get()
      if (!state.selection || !state.activeFileId) return
      const activity = state.activities.get(state.activeFileId)
      if (!activity) return

      state.pushHistory()
      const updated = trimSelection(activity, state.selection)
      const activities = new Map(state.activities)
      activities.set(state.activeFileId, updated)
      set({ activities, selection: null })
    },

    applySplit: () => {
      const state = get()
      if (!state.selection || !state.activeFileId) return
      const activity = state.activities.get(state.activeFileId)
      if (!activity) return

      state.pushHistory()
      const updated = splitAtSelection(activity, state.selection)
      const activities = new Map(state.activities)
      activities.set(state.activeFileId, updated)
      set({ activities, selection: null })
    },

    applyMerge: (trackIds: string[]) => {
      const state = get()
      if (!state.activeFileId) return
      const activity = state.activities.get(state.activeFileId)
      if (!activity) return

      state.pushHistory()
      const updated = mergeTracks(activity, trackIds)
      const activities = new Map(state.activities)
      activities.set(state.activeFileId, updated)
      set({ activities })
    },

    closeGap: (trackId: string, afterSegmentIndex: number) => {
      const state = get()
      if (!state.activeFileId) return
      const activity = state.activities.get(state.activeFileId)
      if (!activity) return

      state.pushHistory()
      const updated = closeGap(activity, trackId, afterSegmentIndex)
      const activities = new Map(state.activities)
      activities.set(state.activeFileId, updated)
      set({ activities })
    },

    deleteMetric: (metricKey: string) => {
      const state = get()
      if (!state.activeFileId) return
      const activity = state.activities.get(state.activeFileId)
      if (!activity) return

      state.pushHistory()
      const updated: Activity = {
        ...activity,
        tracks: activity.tracks.map(track => ({
          ...track,
          segments: track.segments.map(seg => ({
            ...seg,
            points: seg.points.map(point => {
              // eslint-disable-next-line @typescript-eslint/no-unused-vars
              const { [metricKey]: _removed, ...rest } = point
              return rest as typeof point
            }),
          })),
        })),
      }
      const activities = new Map(state.activities)
      activities.set(state.activeFileId, updated)
      set({ activities })
    },

    mergeFiles: (fileIds: string[]) => {
      const state = get()
      const activitiesToMerge: Activity[] = []
      for (const id of fileIds) {
        const activity = state.activities.get(id)
        if (activity) activitiesToMerge.push(activity)
      }
      if (activitiesToMerge.length < 2) return

      state.pushHistory()
      const merged = mergeActivities(activitiesToMerge)
      const newFileId = merged.id

      const activities = new Map(state.activities)
      for (const id of fileIds) {
        activities.delete(id)
      }
      activities.set(newFileId, merged)

      const files = state.files.filter(f => !fileIds.includes(f.id))
      files.push({
        id: newFileId,
        name: merged.name,
        status: 'ready',
        progress: 100,
      })

      set({ activities, files, activeFileId: newFileId })
    },

    pushHistory: () =>
      set(state => {
        const entry: HistoryEntry = {
          activities: new Map(state.activities),
        }
        const history = state.history.slice(0, state.historyIndex + 1)
        history.push(entry)
        if (history.length > MAX_HISTORY) history.shift()
        return { history, historyIndex: history.length - 1 }
      }),

    undo: () => {
      const state = get()
      if (state.historyIndex <= 0) return
      const newIndex = state.historyIndex - 1
      const entry = state.history[newIndex]
      set({ activities: new Map(entry.activities), historyIndex: newIndex })
    },

    redo: () => {
      const state = get()
      if (state.historyIndex >= state.history.length - 1) return
      const newIndex = state.historyIndex + 1
      const entry = state.history[newIndex]
      set({ activities: new Map(entry.activities), historyIndex: newIndex })
    },

    canUndo: () => get().historyIndex > 0,
    canRedo: () => get().historyIndex < get().history.length - 1,
  }
})
