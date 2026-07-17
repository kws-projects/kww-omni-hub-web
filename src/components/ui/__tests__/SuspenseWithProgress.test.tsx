import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'

import { SuspenseWithProgress } from '../SuspenseWithProgress'

describe('SuspenseWithProgress', () => {
  it('renders children inside the progress wrapper', () => {
    render(
      <MemoryRouter>
        <SuspenseWithProgress>
          <div>page-content</div>
        </SuspenseWithProgress>
      </MemoryRouter>
    )

    expect(screen.getByText('page-content')).toBeInTheDocument()
  })
})
