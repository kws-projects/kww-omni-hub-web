import type { Activity } from '../types/activity'
import { activityToFit } from '../utils/fit-exporter'
import { activityToGpx } from '../utils/gpx-exporter'

type ExportFormat = 'gpx' | 'fit'

export type ExportWorkerMessage =
  | { type: 'EXPORT'; activity: Activity; format: ExportFormat }
  | { type: 'BATCH_EXPORT'; activities: Activity[]; format: ExportFormat }

export type ExportWorkerResponse =
  | { type: 'PROGRESS'; percent: number }
  | { type: 'COMPLETE'; blob: Blob; filename: string }
  | { type: 'BATCH_COMPLETE'; files: { blob: Blob; filename: string }[] }
  | { type: 'ERROR'; message: string }

self.onmessage = (event: MessageEvent<ExportWorkerMessage>) => {
  const msg = event.data

  try {
    if (msg.type === 'EXPORT') {
      self.postMessage({
        type: 'PROGRESS',
        percent: 20,
      } satisfies ExportWorkerResponse)
      const result = exportActivity(msg.activity, msg.format)
      self.postMessage({
        type: 'PROGRESS',
        percent: 90,
      } satisfies ExportWorkerResponse)
      self.postMessage({
        type: 'COMPLETE',
        blob: result.blob,
        filename: result.filename,
      } satisfies ExportWorkerResponse)
    } else if (msg.type === 'BATCH_EXPORT') {
      const files: { blob: Blob; filename: string }[] = []
      const total = msg.activities.length

      for (let i = 0; i < total; i++) {
        const result = exportActivity(msg.activities[i], msg.format)
        files.push(result)
        self.postMessage({
          type: 'PROGRESS',
          percent: Math.round(((i + 1) / total) * 90),
        } satisfies ExportWorkerResponse)
      }

      self.postMessage({
        type: 'BATCH_COMPLETE',
        files,
      } satisfies ExportWorkerResponse)
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Export failed'
    self.postMessage({ type: 'ERROR', message } satisfies ExportWorkerResponse)
  }
}

function exportActivity(
  activity: Activity,
  format: ExportFormat
): { blob: Blob; filename: string } {
  if (format === 'gpx') {
    const xml = activityToGpx(activity)
    const blob = new Blob([xml], { type: 'application/gpx+xml' })
    return { blob, filename: `${sanitizeFilename(activity.name)}.gpx` }
  } else {
    const bytes = activityToFit(activity)
    const buffer = bytes.buffer.slice(
      bytes.byteOffset,
      bytes.byteOffset + bytes.byteLength
    ) as ArrayBuffer
    const blob = new Blob([buffer], { type: 'application/octet-stream' })
    return { blob, filename: `${sanitizeFilename(activity.name)}.fit` }
  }
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9_\-. ]/g, '_').trim() || 'activity'
}
