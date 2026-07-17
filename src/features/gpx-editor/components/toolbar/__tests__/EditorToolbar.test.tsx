import '@/i18n/config'

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { EditorToolbar } from '../EditorToolbar'

const baseProps = {
  activeTool: 'select' as const,
  onToolChange: vi.fn(),
  onImport: vi.fn(),
  onExport: vi.fn(),
  canUndo: true,
  canRedo: true,
  onUndo: vi.fn(),
  onRedo: vi.fn(),
}

describe('EditorToolbar', () => {
  it('fires import/export/undo/redo handlers', () => {
    const onImport = vi.fn()
    const onExport = vi.fn()
    const onUndo = vi.fn()
    const onRedo = vi.fn()

    render(
      <EditorToolbar
        {...baseProps}
        onImport={onImport}
        onExport={onExport}
        onUndo={onUndo}
        onRedo={onRedo}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: /Import/i }))
    fireEvent.click(screen.getByRole('button', { name: /Export/i }))
    expect(onImport).toHaveBeenCalledOnce()
    expect(onExport).toHaveBeenCalledOnce()

    const buttons = screen.getAllByRole('button')
    fireEvent.click(buttons[2])
    fireEvent.click(buttons[3])
    expect(onUndo).toHaveBeenCalledOnce()
    expect(onRedo).toHaveBeenCalledOnce()
  })

  it('changes tools and runs trim/split when already active with selection', () => {
    const onToolChange = vi.fn()
    const onTrim = vi.fn()
    const onSplit = vi.fn()

    const { rerender } = render(
      <EditorToolbar
        {...baseProps}
        activeTool="select"
        onToolChange={onToolChange}
        hasSelection
        onTrim={onTrim}
        onSplit={onSplit}
      />
    )

    const buttons = screen.getAllByRole('button')
    // import, export, undo, redo, select, trim, split, merge
    fireEvent.click(buttons[5])
    expect(onToolChange).toHaveBeenCalledWith('trim')

    rerender(
      <EditorToolbar
        {...baseProps}
        activeTool="trim"
        onToolChange={onToolChange}
        hasSelection
        onTrim={onTrim}
        onSplit={onSplit}
      />
    )
    fireEvent.click(screen.getAllByRole('button')[5])
    expect(onTrim).toHaveBeenCalledOnce()

    rerender(
      <EditorToolbar
        {...baseProps}
        activeTool="split"
        onToolChange={onToolChange}
        hasSelection
        onTrim={onTrim}
        onSplit={onSplit}
      />
    )
    fireEvent.click(screen.getAllByRole('button')[6])
    expect(onSplit).toHaveBeenCalledOnce()
  })
})
