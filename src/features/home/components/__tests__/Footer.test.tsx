import '@/i18n/config'

import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Footer } from '../Footer'

vi.mock('@/config/env', () => ({
  env: {
    isProduction: false,
    appVersion: '1.2.1',
  },
}))

describe('Footer', () => {
  it('renders designer credit and develop version badge', () => {
    render(<Footer />)

    expect(screen.getByRole('link', { name: 'Kenneth Wong' })).toHaveAttribute(
      'href',
      'https://www.kwwdev.com/'
    )
    expect(screen.getByText(/Develop v1\.2\.1/)).toBeInTheDocument()
  })
})
