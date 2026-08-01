import '@/i18n/config'

import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import { LoadingSpinner } from '../LoadingSpinner'

describe('LoadingSpinner', () => {
  it('exposes a status role with the loading label', () => {
    render(<LoadingSpinner />)
    expect(
      screen.getByRole('status', { name: 'Loading...' })
    ).toBeInTheDocument()
  })

  it('applies an optional className', () => {
    const { container } = render(<LoadingSpinner className="custom" />)
    expect(container.firstChild).toHaveClass('custom')
  })
})
