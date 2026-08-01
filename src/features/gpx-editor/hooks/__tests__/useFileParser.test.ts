import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useEditorStore } from '../useEditorStore'
import { useFileParser } from '../useFileParser'

const MINIMAL_GPX = `<?xml version="1.0" encoding="UTF-8"?>
<gpx version="1.1" creator="test">
  <trk>
    <trkseg>
      <trkpt lat="25.033" lon="121.565">
        <ele>10</ele>
        <time>2024-01-01T08:00:00Z</time>
      </trkpt>
      <trkpt lat="25.034" lon="121.566">
        <ele>12</ele>
        <time>2024-01-01T08:00:10Z</time>
      </trkpt>
    </trkseg>
  </trk>
</gpx>`

function createGpxFile(name: string): File {
  const bytes = new TextEncoder().encode(MINIMAL_GPX)
  const file = new File([bytes], name, { type: 'application/gpx+xml' })
  // jsdom File may omit arrayBuffer(); provide a compatible implementation.
  if (typeof file.arrayBuffer !== 'function') {
    Object.defineProperty(file, 'arrayBuffer', {
      value: async () =>
        bytes.buffer.slice(
          bytes.byteOffset,
          bytes.byteOffset + bytes.byteLength
        ),
    })
  }
  return file
}

describe('useFileParser', () => {
  beforeEach(() => {
    useEditorStore.setState({
      files: [],
      activeFileId: null,
      activities: new Map(),
      activeTool: 'select',
      selection: null,
      history: [],
      historyIndex: -1,
    })

    // Force main-thread fallback (jsdom Worker support is limited).
    vi.stubGlobal(
      'Worker',
      class {
        constructor() {
          throw new Error('Worker unavailable in test')
        }
      }
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('parses a GPX file on the main thread when Worker creation fails', async () => {
    const { result } = renderHook(() => useFileParser())
    const file = createGpxFile('run.gpx')

    await act(async () => {
      result.current.parseFile(file)
    })

    await waitFor(() => {
      const files = useEditorStore.getState().files
      expect(files).toHaveLength(1)
      expect(files[0].status).toBe('ready')
      expect(useEditorStore.getState().activities.size).toBe(1)
    })
  })

  it('parses multiple files via parseFiles', async () => {
    const { result } = renderHook(() => useFileParser())
    const files = [createGpxFile('a.gpx'), createGpxFile('b.gpx')]

    await act(async () => {
      result.current.parseFiles(files)
    })

    await waitFor(() => {
      expect(useEditorStore.getState().files).toHaveLength(2)
      expect(
        useEditorStore.getState().files.every(f => f.status === 'ready')
      ).toBe(true)
    })
  })
})
