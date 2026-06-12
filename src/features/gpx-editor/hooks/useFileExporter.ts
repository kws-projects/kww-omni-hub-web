import { useCallback, useRef } from 'react'

import type { ExportWorkerResponse } from '../workers/export.worker'
import { useEditorStore } from './useEditorStore'

export function useFileExporter() {
  const workerRef = useRef<Worker | null>(null)
  const { activities, activeFileId } = useEditorStore()

  const getWorker = useCallback(() => {
    if (!workerRef.current) {
      workerRef.current = new Worker(
        new URL('../workers/export.worker.ts', import.meta.url),
        { type: 'module' }
      )
    }
    return workerRef.current
  }, [])

  const downloadBlob = useCallback((blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  const exportActive = useCallback(
    (format: 'gpx' | 'fit') => {
      if (!activeFileId) return
      const activity = activities.get(activeFileId)
      if (!activity) return

      const worker = getWorker()
      const handleMessage = (event: MessageEvent<ExportWorkerResponse>) => {
        const msg = event.data
        if (msg.type === 'COMPLETE') {
          downloadBlob(msg.blob, msg.filename)
          worker.removeEventListener('message', handleMessage)
        } else if (msg.type === 'ERROR') {
          console.error('Export error:', msg.message)
          worker.removeEventListener('message', handleMessage)
        }
      }

      worker.addEventListener('message', handleMessage)
      worker.postMessage({ type: 'EXPORT', activity, format })
    },
    [activeFileId, activities, getWorker, downloadBlob]
  )

  const exportAll = useCallback(
    (format: 'gpx' | 'fit') => {
      const allActivities = Array.from(activities.values())
      if (allActivities.length === 0) return

      const worker = getWorker()
      const handleMessage = (event: MessageEvent<ExportWorkerResponse>) => {
        const msg = event.data
        if (msg.type === 'BATCH_COMPLETE') {
          for (const file of msg.files) {
            downloadBlob(file.blob, file.filename)
          }
          worker.removeEventListener('message', handleMessage)
        } else if (msg.type === 'ERROR') {
          console.error('Batch export error:', msg.message)
          worker.removeEventListener('message', handleMessage)
        }
      }

      worker.addEventListener('message', handleMessage)
      worker.postMessage({
        type: 'BATCH_EXPORT',
        activities: allActivities,
        format,
      })
    },
    [activities, getWorker, downloadBlob]
  )

  return { exportActive, exportAll }
}
