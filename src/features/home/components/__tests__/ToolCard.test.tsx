import '@/i18n/config'

import { render, screen } from '@testing-library/react'
import { Map } from 'lucide-react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { ToolCard } from '../ToolCard'

describe('ToolCard', () => {
  it('renders translated title/description and links to the tool', () => {
    render(
      <MemoryRouter>
        <ToolCard
          titleKey="home.features.gpxEditor.title"
          descriptionKey="home.features.gpxEditor.description"
          href="/gpx-editor"
          icon={Map}
        />
      </MemoryRouter>
    )

    expect(
      screen.getByRole('link', { name: /GPX \/ FIT Editor/i })
    ).toHaveAttribute('href', '/gpx-editor')
    expect(
      screen.getByText(/Edit, visualize, and convert GPS track files/i)
    ).toBeInTheDocument()
  })
})
