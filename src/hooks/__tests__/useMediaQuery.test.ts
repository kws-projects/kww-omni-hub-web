import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useMediaQuery } from '../useMediaQuery'

describe('useMediaQuery', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  function mockMatchMedia(initial: boolean) {
    const listeners = new Set<(event: MediaQueryListEvent) => void>()
    const mql = {
      matches: initial,
      media: '(min-width: 1024px)',
      onchange: null,
      addEventListener: vi.fn(
        (_event: string, handler: (event: MediaQueryListEvent) => void) => {
          listeners.add(handler)
        }
      ),
      removeEventListener: vi.fn(
        (_event: string, handler: (event: MediaQueryListEvent) => void) => {
          listeners.delete(handler)
        }
      ),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }

    window.matchMedia = vi.fn().mockReturnValue(mql)

    return {
      mql,
      emit(matches: boolean) {
        mql.matches = matches
        listeners.forEach(handler =>
          handler({ matches } as MediaQueryListEvent)
        )
      },
    }
  }

  it('returns the initial matchMedia result', () => {
    mockMatchMedia(true)
    const { result } = renderHook(() => useMediaQuery('(min-width: 1024px)'))
    expect(result.current).toBe(true)
  })

  it('updates when the media query changes', () => {
    const { emit } = mockMatchMedia(false)
    const { result } = renderHook(() => useMediaQuery('(min-width: 1024px)'))

    expect(result.current).toBe(false)

    act(() => {
      emit(true)
    })

    expect(result.current).toBe(true)
  })

  it('removes the listener on unmount', () => {
    const { mql } = mockMatchMedia(false)
    const { unmount } = renderHook(() => useMediaQuery('(min-width: 1024px)'))

    unmount()
    expect(mql.removeEventListener).toHaveBeenCalled()
  })
})
