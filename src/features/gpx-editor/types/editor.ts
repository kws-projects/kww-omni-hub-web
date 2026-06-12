export type EditorTool = 'select' | 'trim' | 'split' | 'merge' | 'pan' | 'zoom'

export type UnitSystem = 'metric' | 'imperial'

export interface TimeRange {
  start: number
  end: number
}

export interface Selection {
  activityId: string
  trackId: string
  segmentId: string
  range: TimeRange
}

export interface FileEntry {
  id: string
  name: string
  status: 'loading' | 'ready' | 'error'
  progress: number
  error?: string
}
