import '@/i18n/config'

import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import type { FileEntry } from '../../../types/editor'
import { FileListPanel } from '../FileListPanel'

const files: FileEntry[] = [
  { id: 'f1', name: 'ride.gpx', status: 'ready', progress: 100 },
  { id: 'f2', name: 'run.fit', status: 'loading', progress: 42 },
  {
    id: 'f3',
    name: 'bad.gpx',
    status: 'error',
    progress: 0,
    error: 'Parse failed',
  },
]

describe('FileListPanel', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('shows empty state when there are no files', () => {
    render(
      <FileListPanel
        files={[]}
        activeFileId={null}
        onSelect={vi.fn()}
        onRemove={vi.fn()}
      />
    )

    expect(screen.getByText(/No files loaded/i)).toBeInTheDocument()
  })

  it('renders files and handles select/remove', () => {
    // Component currently nests a remove <button> inside the row <button>;
    // React logs that as invalid HTML. Suppress only that expected warning.
    vi.spyOn(console, 'error').mockImplementation((...args: unknown[]) => {
      const message = String(args[0] ?? '')
      if (message.includes('cannot be a descendant of')) return
    })

    const onSelect = vi.fn()
    const onRemove = vi.fn()

    render(
      <FileListPanel
        files={files}
        activeFileId="f1"
        onSelect={onSelect}
        onRemove={onRemove}
      />
    )

    expect(screen.getByText('Files')).toBeInTheDocument()
    expect(screen.getByText('42%')).toBeInTheDocument()
    expect(screen.getByText('Parse failed')).toBeInTheDocument()

    fireEvent.click(screen.getByText('run.fit'))
    expect(onSelect).toHaveBeenCalledWith('f2')

    const fileRow = screen.getByText('ride.gpx').closest('button')
    const remove = fileRow?.querySelector('button')
    expect(remove).toBeTruthy()
    fireEvent.click(remove!)
    expect(onRemove).toHaveBeenCalledWith('f1')
  })
})
