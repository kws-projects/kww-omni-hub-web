import '@/i18n/config'

import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'

import { HomePage } from '../HomePage'

vi.mock('../sketches/FlowFieldSketch', () => ({
  FlowFieldSketch: () => <div data-testid="flow-field-sketch" />,
}))

vi.mock('@/config/env', () => ({
  env: {
    isProduction: false,
    appVersion: '1.2.1',
    appName: 'Omni Hub',
  },
}))

describe('HomePage', () => {
  it('composes hero, tools, sketch, and footer', () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>
    )

    expect(screen.getByTestId('flow-field-sketch')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Omni Hub' })
    ).toBeInTheDocument()
    expect(
      screen.getAllByRole('link', { name: /GPX \/ FIT Editor/i }).length
    ).toBeGreaterThan(0)
    expect(screen.getByText(/Develop v1\.2\.1/)).toBeInTheDocument()
  })
})
