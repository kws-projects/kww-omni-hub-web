import '@/i18n/config'

import { ThemeProvider } from '@/app/providers/ThemeProvider'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { RootLayout } from '../RootLayout'

const DESKTOP_QUERY = 'min-width: 1024px'

// jsdom has no matchMedia; mock it so we can drive the lg breakpoint.
// useMediaQuery keys off the desktop query; ThemeProvider uses the
// prefers-color-scheme query, which should resolve to light (false).
function mockViewport(isDesktop: boolean) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: query.includes(DESKTOP_QUERY) ? isDesktop : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }))
}

function renderLayout() {
  return render(
    <MemoryRouter>
      <ThemeProvider>
        <RootLayout />
      </ThemeProvider>
    </MemoryRouter>
  )
}

function getAside(container: HTMLElement): HTMLElement {
  const aside = container.querySelector('aside')
  if (!aside) throw new Error('aside not found')
  return aside as HTMLElement
}

describe('RootLayout responsive sidebar', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('desktop (>= lg)', () => {
    it('renders the collapsed sidebar by default (no labels)', () => {
      mockViewport(true)
      const { container } = renderLayout()

      // App name only renders when expanded
      expect(
        screen.queryByRole('link', { name: 'Omni Hub' })
      ).not.toBeInTheDocument()
      expect(getAside(container)).toHaveClass('w-16')
    })

    it('renders the expanded sidebar with labels when not collapsed', () => {
      localStorage.setItem('sidebar-collapsed', 'false')
      mockViewport(true)
      const { container } = renderLayout()

      expect(screen.getByRole('link', { name: 'Omni Hub' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'GPX / FIT Editor' })
      ).toBeInTheDocument()
      expect(getAside(container)).toHaveClass('w-64')
    })

    it('toggles the collapse rail with the toggle-sidebar shortcut (meta+b)', () => {
      mockViewport(true)
      const { container } = renderLayout()

      // Default is collapsed on desktop
      expect(getAside(container)).toHaveClass('w-16')

      fireEvent.keyDown(document.body, { key: 'b', metaKey: true })
      expect(getAside(container)).toHaveClass('w-64')

      fireEvent.keyDown(document.body, { key: 'b', metaKey: true })
      expect(getAside(container)).toHaveClass('w-16')
    })
  })

  describe('mobile (< lg)', () => {
    it('always renders the expanded drawer even when collapse is the stored preference', () => {
      // Stored preference is collapsed, but collapse is a desktop-only feature.
      localStorage.setItem('sidebar-collapsed', 'true')
      mockViewport(false)
      const { container } = renderLayout()

      expect(screen.getByRole('link', { name: 'Omni Hub' })).toBeInTheDocument()
      expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument()
      expect(
        screen.getByRole('link', { name: 'GPX / FIT Editor' })
      ).toBeInTheDocument()
      expect(getAside(container)).toHaveClass('w-64')
      expect(getAside(container)).not.toHaveClass('w-16')
    })

    it('exposes a menu button that opens the drawer', () => {
      mockViewport(false)
      const { container } = renderLayout()

      const aside = getAside(container)
      expect(aside).toHaveClass('-translate-x-full')

      const menuButton = screen.getByRole('button', { name: 'Open menu' })
      fireEvent.click(menuButton)

      expect(getAside(container)).toHaveClass('translate-x-0')
      expect(getAside(container)).not.toHaveClass('-translate-x-full')
    })

    it('toggles the drawer with the toggle-sidebar shortcut (meta+b)', () => {
      mockViewport(false)
      const { container } = renderLayout()

      expect(getAside(container)).toHaveClass('-translate-x-full')

      fireEvent.keyDown(document.body, { key: 'b', metaKey: true })
      expect(getAside(container)).toHaveClass('translate-x-0')
      expect(getAside(container)).not.toHaveClass('-translate-x-full')

      fireEvent.keyDown(document.body, { key: 'b', metaKey: true })
      expect(getAside(container)).toHaveClass('-translate-x-full')
    })
  })

  // These guard the flexbox fix that prevented the sidebar from being
  // squished/hidden by the editor's min-width content. Changing them
  // can reintroduce the regression.
  describe('layout invariants', () => {
    it('keeps the sidebar from shrinking', () => {
      mockViewport(true)
      const { container } = renderLayout()
      expect(getAside(container)).toHaveClass('shrink-0')
    })

    it('animates the drawer slide via the translate property', () => {
      // Tailwind v4 translate-x utilities use the `translate` property, not
      // `transform`; the transition must list `translate` or the mobile
      // drawer slide will not animate.
      mockViewport(false)
      const { container } = renderLayout()
      expect(getAside(container)).toHaveClass('transition-[width,translate]')
    })

    it('lets the content column absorb horizontal overflow', () => {
      mockViewport(true)
      const { container } = renderLayout()

      const main = container.querySelector('main')
      if (!main) throw new Error('main not found')
      expect(main).toHaveClass('min-w-0')
      expect(main).toHaveClass('min-h-0')

      const contentColumn = main.parentElement
      expect(contentColumn).toHaveClass('min-w-0')
      expect(contentColumn).toHaveClass('min-h-0')
    })
  })
})
