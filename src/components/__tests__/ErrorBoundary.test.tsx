import '@/i18n/config'

import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ErrorBoundary } from '../ErrorBoundary'

const captureException = vi.fn()

vi.mock('@/lib/monitoring', () => ({
  monitoring: {
    captureException: (...args: unknown[]) => captureException(...args),
  },
}))

function Boom(): never {
  throw new Error('render crash')
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    captureException.mockClear()
  })

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <p>ok</p>
      </ErrorBoundary>
    )
    expect(screen.getByText('ok')).toBeInTheDocument()
  })

  it('shows ErrorFallback and reports the error', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByText('render crash')).toBeInTheDocument()
    expect(captureException).toHaveBeenCalled()
    expect(captureException.mock.calls[0][1]).toMatchObject({
      tags: { boundary: 'ErrorBoundary' },
    })

    spy.mockRestore()
  })

  it('renders a custom fallback when provided', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})

    render(
      <ErrorBoundary fallback={<div>Custom fallback</div>}>
        <Boom />
      </ErrorBoundary>
    )

    expect(screen.getByText('Custom fallback')).toBeInTheDocument()
    spy.mockRestore()
  })

  it('resets after retry', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    let shouldThrow = true

    function Flaky() {
      if (shouldThrow) throw new Error('temporary')
      return <p>recovered</p>
    }

    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>
    )

    expect(screen.getByText('temporary')).toBeInTheDocument()

    shouldThrow = false
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(screen.getByText('recovered')).toBeInTheDocument()

    spy.mockRestore()
  })
})
