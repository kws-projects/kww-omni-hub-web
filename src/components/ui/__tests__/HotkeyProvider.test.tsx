import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { HotkeyProvider, useHotkeys } from '../HotkeyProvider'

function Probe() {
  const { registerHandler, commandPaletteOpen, sidebarCollapsed } = useHotkeys()
  registerHandler('toggleTheme', () => {
    document.body.dataset.themeToggled = '1'
  })

  return (
    <div>
      <span data-testid="palette">{String(commandPaletteOpen)}</span>
      <span data-testid="sidebar">{String(sidebarCollapsed)}</span>
    </div>
  )
}

describe('HotkeyProvider', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('throws outside the provider', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => render(<Probe />)).toThrow(
      /useHotkeys must be used within a HotkeyProvider/
    )
    spy.mockRestore()
  })

  it('opens the command palette and toggles the sidebar via shortcuts', () => {
    render(
      <MemoryRouter>
        <HotkeyProvider>
          <Probe />
        </HotkeyProvider>
      </MemoryRouter>
    )

    expect(screen.getByTestId('palette')).toHaveTextContent('false')
    fireEvent.keyDown(document, { key: 'k', metaKey: true })
    expect(screen.getByTestId('palette')).toHaveTextContent('true')

    fireEvent.keyDown(document, { key: 'b', metaKey: true })
    expect(screen.getByTestId('sidebar')).toHaveTextContent('false')
  })
})
