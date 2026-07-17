import '@/i18n/config'

import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { HotkeyProvider } from '../HotkeyProvider'
import { ThemeToggle } from '../ThemeToggle'

function mockMatchMedia() {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

function renderToggle() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <HotkeyProvider>
          <ThemeToggle />
        </HotkeyProvider>
      </ThemeProvider>
    </MemoryRouter>
  )
}

describe('ThemeToggle', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.className = ''
    mockMatchMedia()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('toggles between light and dark themes', () => {
    renderToggle()

    const button = screen.getByRole('button')
    expect(button).toHaveAttribute('aria-label', 'Dark')

    fireEvent.click(button)
    expect(document.documentElement).toHaveClass('dark')
    expect(button).toHaveAttribute('aria-label', 'Light')

    fireEvent.click(button)
    expect(document.documentElement).toHaveClass('light')
  })
})
