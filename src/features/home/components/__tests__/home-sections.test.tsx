import '@/i18n/config'

import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { HeroSection } from '../HeroSection'
import { ToolsSection } from '../ToolsSection'
import { TopNavbar } from '../TopNavbar'

describe('HeroSection', () => {
  it('renders the hero title and subtitle', () => {
    render(<HeroSection />)
    expect(
      screen.getByRole('heading', { name: /Omni Hub/i })
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Web-based tools for your daily workflows/i)
    ).toBeInTheDocument()
  })
})

describe('ToolsSection', () => {
  it('lists available tools', () => {
    render(
      <MemoryRouter>
        <ToolsSection />
      </MemoryRouter>
    )

    expect(screen.getByText(/Tools/i)).toBeInTheDocument()
    expect(
      screen.getByRole('link', { name: /GPX \/ FIT Editor/i })
    ).toHaveAttribute('href', '/gpx-editor')
  })
})

describe('TopNavbar', () => {
  it('highlights the active route', () => {
    render(
      <MemoryRouter initialEntries={['/gpx-editor']}>
        <TopNavbar />
      </MemoryRouter>
    )

    const gpxLink = screen.getByRole('link', { name: /GPX \/ FIT Editor/i })
    expect(gpxLink).toHaveClass('bg-accent')
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveClass(
      'bg-accent'
    )
  })
})
