import { useCallback, useRef } from 'react'

import type { Activity } from '../types/activity'
import { parseFit } from '../utils/fit-parser'
import { parseGpx } from '../utils/gpx-parser'
import type { ParseWorkerResponse } from '../workers/parse.worker'
import { useEditorStore } from './useEditorStore'

export function useFileParser() {
  const workerRef = useRef<Worker | null>(null)
  const workerFailed = useRef(false)
  const {
    addFile,
    updateFileProgress,
    setFileReady,
    setFileError,
    setActivity,
    setActiveFile,
  } = useEditorStore()

  const getWorker = useCallback((): Worker | null => {
    if (workerFailed.current) return null
    if (!workerRef.current) {
      try {
        workerRef.current = new Worker(
          new URL('../workers/parse.worker.ts', import.meta.url),
          { type: 'module' }
        )
      } catch {
        workerFailed.current = true
        return null
      }
    }
    return workerRef.current
  }, [])

  const parseOnMainThread = useCallback(
    async (file: File, fileId: string) => {
      try {
        updateFileProgress(fileId, 10)
        const buffer = await file.arrayBuffer()
        updateFileProgress(fileId, 40)

        const ext = file.name.toLowerCase().split('.').pop()
        let activity: Activity

        if (ext === 'fit') {
          activity = parseFit(buffer, file.name)
        } else {
          const text = new TextDecoder().decode(buffer)
          activity = parseGpx(text, file.name)
        }

        updateFileProgress(fileId, 90)
        setFileReady(fileId)
        setActivity(fileId, activity)
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unknown parsing error'
        setFileError(fileId, message)
      }
    },
    [updateFileProgress, setFileReady, setActivity, setFileError]
  )

  const parseFile = useCallback(
    (file: File) => {
      const fileId = crypto.randomUUID()

      addFile({
        id: fileId,
        name: file.name,
        status: 'loading',
        progress: 0,
      })
      setActiveFile(fileId)

      const worker = getWorker()

      if (!worker) {
        parseOnMainThread(file, fileId)
        return
      }

      const handleMessage = (event: MessageEvent<ParseWorkerResponse>) => {
        const msg = event.data
        switch (msg.type) {
          case 'PROGRESS':
            updateFileProgress(fileId, msg.percent)
            break
          case 'COMPLETE':
            setFileReady(fileId)
            setActivity(fileId, msg.activity as Activity)
            cleanup()
            break
          case 'ERROR':
            cleanup()
            parseOnMainThread(file, fileId)
            break
        }
      }

      const handleError = () => {
        cleanup()
        workerFailed.current = true
        workerRef.current = null
        parseOnMainThread(file, fileId)
      }

      const cleanup = () => {
        worker.removeEventListener('message', handleMessage)
        worker.removeEventListener('error', handleError)
      }

      worker.addEventListener('message', handleMessage)
      worker.addEventListener('error', handleError)
      worker.postMessage({ type: 'PARSE', file })
    },
    [
      addFile,
      setActiveFile,
      getWorker,
      updateFileProgress,
      setFileReady,
      setActivity,
      parseOnMainThread,
    ]
  )

  const parseFiles = useCallback(
    (files: FileList | File[]) => {
      Array.from(files).forEach(parseFile)
    },
    [parseFile]
  )

  return { parseFile, parseFiles }
}
