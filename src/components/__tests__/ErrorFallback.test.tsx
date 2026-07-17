import '@/i18n/config'

import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ErrorFallback } from '../ErrorFallback'

describe('ErrorFallback', () => {
  it('renders the error message and retry control', () => {
    const onReset = vi.fn()
    render(
      <ErrorFallback error={new Error('Something broke')} onReset={onReset} />
    )

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByText('Something broke')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onReset).toHaveBeenCalledOnce()
  })

  it('omits the message paragraph when error is null', () => {
    render(<ErrorFallback error={null} onReset={vi.fn()} />)
    expect(screen.queryByText(/broke/i)).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Retry' })).toBeInTheDocument()
  })
})
