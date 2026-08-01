import '@/i18n/config'

import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CommandPalette } from '../CommandPalette'
import { HotkeyProvider, useHotkeys } from '../HotkeyProvider'

function OpenPalette() {
  const { setCommandPaletteOpen } = useHotkeys()
  return (
    <button type="button" onClick={() => setCommandPaletteOpen(true)}>
      open
    </button>
  )
}

function renderPalette() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <HotkeyProvider>
          <OpenPalette />
          <CommandPalette />
        </HotkeyProvider>
      </ThemeProvider>
    </MemoryRouter>
  )
}

describe('CommandPalette', () => {
  beforeEach(() => {
    localStorage.clear()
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
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('opens, filters commands, and executes on Enter', async () => {
    renderPalette()

    fireEvent.click(screen.getByRole('button', { name: 'open' }))

    const input = await screen.findByPlaceholderText(
      /Type a command or search/i
    )
    fireEvent.change(input, { target: { value: 'Home' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    await waitFor(() => {
      expect(
        screen.queryByPlaceholderText(/Type a command or search/i)
      ).not.toBeInTheDocument()
    })
  })

  it('closes on Escape', async () => {
    renderPalette()
    fireEvent.click(screen.getByRole('button', { name: 'open' }))

    const input = await screen.findByPlaceholderText(
      /Type a command or search/i
    )
    fireEvent.keyDown(input, { key: 'Escape' })

    await waitFor(() => {
      expect(
        screen.queryByPlaceholderText(/Type a command or search/i)
      ).not.toBeInTheDocument()
    })
  })
})
