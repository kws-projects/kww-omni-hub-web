import { cn } from '@/lib/utils'
import { AlertCircle, File, Loader2, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import type { FileEntry } from '../../types/editor'

interface FileListPanelProps {
  files: FileEntry[]
  activeFileId: string | null
  onSelect: (id: string) => void
  onRemove: (id: string) => void
}

export function FileListPanel({
  files,
  activeFileId,
  onSelect,
  onRemove,
}: FileListPanelProps) {
  const { t } = useTranslation()

  if (files.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-4 text-center">
        <File className="mb-2 size-8 text-muted-foreground/50" />
        <p className="text-xs text-muted-foreground">
          {t('gpxEditor.fileList.empty')}
        </p>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b px-3 py-2">
        <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
          {t('gpxEditor.fileList.title')}
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto p-1">
        {files.map(file => (
          <button
            key={file.id}
            onClick={() => onSelect(file.id)}
            className={cn(
              'group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors',
              file.status === 'error'
                ? 'text-destructive'
                : activeFileId === file.id
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
            )}
          >
            {file.status === 'loading' ? (
              <Loader2 className="size-3.5 shrink-0 animate-spin" />
            ) : file.status === 'error' ? (
              <AlertCircle className="size-3.5 shrink-0" />
            ) : (
              <File className="size-3.5 shrink-0" />
            )}
            <div className="flex flex-1 flex-col gap-0.5 truncate">
              <span className="truncate">{file.name}</span>
              {file.status === 'error' && file.error && (
                <span className="truncate text-[10px] text-destructive/80">
                  {file.error}
                </span>
              )}
            </div>
            {file.status === 'loading' && (
              <span className="text-[10px] tabular-nums">{file.progress}%</span>
            )}
            <button
              onClick={e => {
                e.stopPropagation()
                onRemove(file.id)
              }}
              className="hidden size-4 items-center justify-center rounded text-muted-foreground hover:text-destructive group-hover:inline-flex"
            >
              <X className="size-3" />
            </button>
          </button>
        ))}
      </div>
    </div>
  )
}
