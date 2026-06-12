import { useDocumentTitle } from '@/hooks/useDocumentTitle'
import { cn } from '@/lib/utils'
import { Upload } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Group, Panel } from 'react-resizable-panels'

import { useEditorStore } from '../hooks/useEditorStore'
import { useFileExporter } from '../hooks/useFileExporter'
import { useFileParser } from '../hooks/useFileParser'
import type { EditorTool } from '../types/editor'
import { ChartPanel } from './panels/ChartPanel'
import { FileListPanel } from './panels/FileListPanel'
import { MapPanel } from './panels/MapPanel'
import { PropertiesPanel } from './panels/PropertiesPanel'
import { TimelinePanel } from './panels/TimelinePanel'
import { EditorToolbar } from './toolbar/EditorToolbar'
import { ResizeHandle } from './ui/ResizeHandle'

const TOOL_KEY_MAP: Record<string, EditorTool> = {
  v: 'select',
  t: 'trim',
  s: 'split',
  m: 'merge',
  h: 'pan',
  z: 'zoom',
}

export default function GpxEditorPage() {
  useDocumentTitle('gpxEditor.title')
  const { t } = useTranslation()

  const {
    files,
    activeFileId,
    activeTool,
    setActiveTool,
    setActiveFile,
    removeFile,
    canUndo,
    canRedo,
    undo,
    redo,
    applyTrim,
    applySplit,
    selection,
  } = useEditorStore()

  const { parseFiles } = useFileParser()
  const { exportActive } = useFileExporter()
  const [isDragOver, setIsDragOver] = useState(false)

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      )
        return

      if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault()
        if (e.shiftKey) {
          redo()
        } else {
          undo()
        }
        return
      }

      if ((e.metaKey || e.ctrlKey) && e.key === 'x' && selection) {
        e.preventDefault()
        applyTrim()
        return
      }

      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        const tool = TOOL_KEY_MAP[e.key.toLowerCase()]
        if (tool) {
          e.preventDefault()
          setActiveTool(tool)
        }

        if (e.key === 'Delete' || e.key === 'Backspace') {
          if (selection) {
            e.preventDefault()
            applyTrim()
          }
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [undo, redo, applyTrim, applySplit, selection, setActiveTool])

  const handleImport = useCallback(() => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.gpx,.fit'
    input.multiple = true
    input.onchange = () => {
      if (input.files?.length) {
        parseFiles(input.files)
      }
    }
    input.click()
  }, [parseFiles])

  const handleExport = useCallback(() => {
    exportActive('gpx')
  }, [exportActive])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragOver(false)

      const droppedFiles = Array.from(e.dataTransfer.files).filter(f => {
        const ext = f.name.toLowerCase().split('.').pop()
        return ext === 'gpx' || ext === 'fit'
      })

      if (droppedFiles.length > 0) {
        parseFiles(droppedFiles)
      }
    },
    [parseFiles]
  )

  const hasFiles = files.length > 0

  return (
    <div
      className="relative flex h-[calc(100vh-3.5rem)] flex-col lg:h-screen"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      {isDragOver && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-primary bg-primary/5 p-12">
            <Upload className="size-10 text-primary" />
            <p className="text-lg font-medium text-primary">
              {t('gpxEditor.dropzone')}
            </p>
            <p className="text-sm text-muted-foreground">
              {t('gpxEditor.supportedFormats')}
            </p>
          </div>
        </div>
      )}

      <EditorToolbar
        activeTool={activeTool}
        onToolChange={setActiveTool}
        onImport={handleImport}
        onExport={handleExport}
        canUndo={canUndo()}
        canRedo={canRedo()}
        onUndo={undo}
        onRedo={redo}
        hasSelection={!!selection}
        onTrim={applyTrim}
        onSplit={applySplit}
      />

      {hasFiles ? (
        <Group orientation="vertical" className="flex-1">
          <Panel minSize={30}>
            <Group orientation="horizontal" className="h-full">
              <Panel defaultSize="180px" minSize="140px" maxSize="300px">
                <FileListPanel
                  files={files}
                  activeFileId={activeFileId}
                  onSelect={setActiveFile}
                  onRemove={removeFile}
                />
              </Panel>

              <ResizeHandle orientation="vertical" />

              <Panel minSize={30}>
                <Group orientation="vertical" className="h-full">
                  <Panel defaultSize={55} minSize={20}>
                    <MapPanel />
                  </Panel>
                  <ResizeHandle orientation="horizontal" />
                  <Panel defaultSize={45} minSize={20}>
                    <ChartPanel />
                  </Panel>
                </Group>
              </Panel>

              <ResizeHandle orientation="vertical" />

              <Panel defaultSize="240px" minSize="180px" maxSize="400px">
                <PropertiesPanel />
              </Panel>
            </Group>
          </Panel>

          <ResizeHandle orientation="horizontal" />

          <Panel defaultSize="120px" minSize="80px" maxSize="300px">
            <TimelinePanel />
          </Panel>
        </Group>
      ) : (
        <EmptyState onImport={handleImport} />
      )}
    </div>
  )
}

function EmptyState({ onImport }: { onImport: () => void }) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="flex max-w-md flex-col items-center gap-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <Upload className="size-8 text-primary" />
        </div>
        <div>
          <h2 className="text-xl font-semibold">{t('gpxEditor.title')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('gpxEditor.description')}
          </p>
        </div>
        <button
          onClick={onImport}
          className={cn(
            'inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground',
            'shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5'
          )}
        >
          <Upload className="size-4" />
          {t('gpxEditor.upload')}
        </button>
        <p className="text-xs text-muted-foreground">
          {t('gpxEditor.supportedFormats')}
        </p>
      </div>
    </div>
  )
}
