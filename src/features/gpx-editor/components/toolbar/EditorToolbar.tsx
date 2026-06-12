import { Tooltip } from '@/components/ui/Tooltip'
import { cn } from '@/lib/utils'
import {
  Download,
  Hand,
  Merge,
  MousePointer2,
  Redo2,
  Scissors,
  SplitSquareHorizontal,
  Undo2,
  Upload,
  ZoomIn,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import type { EditorTool } from '../../types/editor'

const tools: {
  id: EditorTool
  icon: typeof MousePointer2
  labelKey: string
  descKey: string
}[] = [
  {
    id: 'select',
    icon: MousePointer2,
    labelKey: 'gpxEditor.tools.select',
    descKey: 'gpxEditor.tools.selectDesc',
  },
  {
    id: 'trim',
    icon: Scissors,
    labelKey: 'gpxEditor.tools.trim',
    descKey: 'gpxEditor.tools.trimDesc',
  },
  {
    id: 'split',
    icon: SplitSquareHorizontal,
    labelKey: 'gpxEditor.tools.split',
    descKey: 'gpxEditor.tools.splitDesc',
  },
  {
    id: 'merge',
    icon: Merge,
    labelKey: 'gpxEditor.tools.merge',
    descKey: 'gpxEditor.tools.mergeDesc',
  },
  {
    id: 'pan',
    icon: Hand,
    labelKey: 'gpxEditor.tools.pan',
    descKey: 'gpxEditor.tools.panDesc',
  },
  {
    id: 'zoom',
    icon: ZoomIn,
    labelKey: 'gpxEditor.tools.zoom',
    descKey: 'gpxEditor.tools.zoomDesc',
  },
]

const TOOL_SHORTCUTS: Record<EditorTool, string> = {
  select: 'V',
  trim: 'T',
  split: 'S',
  merge: 'M',
  pan: 'H',
  zoom: 'Z',
}

interface EditorToolbarProps {
  activeTool: EditorTool
  onToolChange: (tool: EditorTool) => void
  onImport: () => void
  onExport: () => void
  canUndo: boolean
  canRedo: boolean
  onUndo: () => void
  onRedo: () => void
  hasSelection?: boolean
  onTrim?: () => void
  onSplit?: () => void
}

export function EditorToolbar({
  activeTool,
  onToolChange,
  onImport,
  onExport,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  hasSelection = false,
  onTrim,
  onSplit,
}: EditorToolbarProps) {
  const { t } = useTranslation()

  const handleToolClick = (toolId: EditorTool) => {
    if (toolId === 'trim' && activeTool === 'trim' && hasSelection) {
      onTrim?.()
      return
    }
    if (toolId === 'split' && activeTool === 'split' && hasSelection) {
      onSplit?.()
      return
    }
    onToolChange(toolId)
  }

  return (
    <div className="flex h-11 items-center gap-1 border-b bg-background px-2">
      <Tooltip label={t('gpxEditor.toolbar.import')} side="bottom">
        <button
          onClick={onImport}
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Upload className="size-3.5" />
          <span className="hidden sm:inline">
            {t('gpxEditor.toolbar.import')}
          </span>
        </button>
      </Tooltip>

      <Tooltip label={t('gpxEditor.toolbar.export')} side="bottom">
        <button
          onClick={onExport}
          className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
        >
          <Download className="size-3.5" />
          <span className="hidden sm:inline">
            {t('gpxEditor.toolbar.export')}
          </span>
        </button>
      </Tooltip>

      <div className="mx-1 h-5 w-px bg-border" />

      <Tooltip
        label={t('gpxEditor.toolbar.undo')}
        shortcut={['Cmd', 'Z']}
        side="bottom"
      >
        <button
          onClick={onUndo}
          disabled={!canUndo}
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          <Undo2 className="size-3.5" />
        </button>
      </Tooltip>
      <Tooltip
        label={t('gpxEditor.toolbar.redo')}
        shortcut={['Cmd', 'Shift', 'Z']}
        side="bottom"
      >
        <button
          onClick={onRedo}
          disabled={!canRedo}
          className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"
        >
          <Redo2 className="size-3.5" />
        </button>
      </Tooltip>

      <div className="mx-1 h-5 w-px bg-border" />

      {tools.map(tool => {
        const isActive = activeTool === tool.id
        const isActionReady =
          isActive &&
          hasSelection &&
          (tool.id === 'trim' || tool.id === 'split')

        return (
          <Tooltip
            key={tool.id}
            label={`${t(tool.labelKey)} — ${t(tool.descKey)}`}
            shortcut={[TOOL_SHORTCUTS[tool.id]]}
            side="bottom"
          >
            <button
              onClick={() => handleToolClick(tool.id)}
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-md transition-colors',
                isActionReady
                  ? 'bg-destructive/15 text-destructive ring-1 ring-destructive/30'
                  : isActive
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <tool.icon className="size-3.5" />
            </button>
          </Tooltip>
        )
      })}
    </div>
  )
}
