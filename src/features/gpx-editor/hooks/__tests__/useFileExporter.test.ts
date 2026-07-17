import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { createTestActivity } from '../../__tests__/helpers/activity'
import { useEditorStore } from '../useEditorStore'
import { useFileExporter } from '../useFileExporter'

class MockWorker {
  listeners = new Map<string, Set<(event: MessageEvent) => void>>()

  addEventListener(type: string, handler: (event: MessageEvent) => void) {
    const set = this.listeners.get(type) ?? new Set()
    set.add(handler)
    this.listeners.set(type, set)
  }

  removeEventListener(type: string, handler: (event: MessageEvent) => void) {
    this.listeners.get(type)?.delete(handler)
  }

  postMessage(data: { type: string }) {
    const handlers = this.listeners.get('message')
    if (!handlers) return

    if (data.type === 'EXPORT') {
      handlers.forEach(handler =>
        handler({
          data: {
            type: 'COMPLETE',
            blob: new Blob(['ok']),
            filename: 'out.gpx',
          },
        } as MessageEvent)
      )
    }

    if (data.type === 'BATCH_EXPORT') {
      handlers.forEach(handler =>
        handler({
          data: {
            type: 'BATCH_COMPLETE',
            files: [{ blob: new Blob(['a']), filename: 'a.gpx' }],
          },
        } as MessageEvent)
      )
    }
  }
}

describe('useFileExporter', () => {
  beforeEach(() => {
    act(() => {
      useEditorStore.setState({
        files: [],
        activeFileId: null,
        activities: new Map(),
        activeTool: 'select',
        selection: null,
        history: [],
        historyIndex: -1,
      })
    })

    vi.stubGlobal(
      'Worker',
      class {
        constructor() {
          return new MockWorker()
        }
      }
    )

    Object.defineProperty(URL, 'createObjectURL', {
      writable: true,
      configurable: true,
      value: vi.fn(() => 'blob:mock'),
    })
    Object.defineProperty(URL, 'revokeObjectURL', {
      writable: true,
      configurable: true,
      value: vi.fn(),
    })
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('is a no-op without an active activity', () => {
    const { result } = renderHook(() => useFileExporter())
    expect(() => result.current.exportActive('gpx')).not.toThrow()
    expect(() => result.current.exportAll('gpx')).not.toThrow()
  })

  it('downloads the active activity export', () => {
    const activity = createTestActivity()
    act(() => {
      useEditorStore.setState({
        activeFileId: activity.id,
        activities: new Map([[activity.id, activity]]),
      })
    })

    const { result } = renderHook(() => useFileExporter())
    act(() => {
      result.current.exportActive('gpx')
    })

    expect(URL.createObjectURL).toHaveBeenCalled()
    expect(HTMLAnchorElement.prototype.click).toHaveBeenCalled()
  })

  it('downloads all activities on batch export', () => {
    const activity = createTestActivity()
    act(() => {
      useEditorStore.setState({
        activities: new Map([[activity.id, activity]]),
      })
    })

    const { result } = renderHook(() => useFileExporter())
    act(() => {
      result.current.exportAll('gpx')
    })

    expect(URL.createObjectURL).toHaveBeenCalled()
  })
})
