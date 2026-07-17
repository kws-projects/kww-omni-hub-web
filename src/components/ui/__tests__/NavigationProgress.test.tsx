import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { NavigationProgress } from '../NavigationProgress'

describe('NavigationProgress', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('renders nothing when not loading', () => {
    const { container } = render(<NavigationProgress loading={false} />)
    expect(container).toBeEmptyDOMElement()
  })

  it('shows a progress bar while loading and hides after completion', () => {
    const { rerender } = render(<NavigationProgress loading={true} />)

    expect(document.querySelector('.fixed')).toBeInTheDocument()

    rerender(<NavigationProgress loading={false} />)

    act(() => {
      vi.advanceTimersByTime(600)
    })

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })
})
