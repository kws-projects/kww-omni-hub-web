import { renderHook } from '@testing-library/react'
import { createElement } from 'react'
import type { ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { usePageTracking } from '../usePageTracking'

const page = vi.fn()

vi.mock('@/lib/analytics', () => ({
  analytics: { page: (...args: unknown[]) => page(...args) },
}))

function wrapper({ children }: { children: ReactNode }) {
  return createElement(
    MemoryRouter,
    { initialEntries: ['/gpx-editor?x=1'] },
    children
  )
}

describe('usePageTracking', () => {
  afterEach(() => {
    page.mockClear()
  })

  it('sends a page view for the current location', () => {
    renderHook(() => usePageTracking(), { wrapper })
    expect(page).toHaveBeenCalledWith('/gpx-editor?x=1')
  })
})
