import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useDocumentTitle } from '../useDocumentTitle'

vi.mock('@/config/env', () => ({
  env: { appName: 'Omni Hub' },
}))

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => (key === 'notFound.title' ? 'Page Not Found' : key),
  }),
}))

describe('useDocumentTitle', () => {
  const originalTitle = document.title

  beforeEach(() => {
    document.title = originalTitle
  })

  afterEach(() => {
    document.title = originalTitle
  })

  it('sets the document title to the app name when no key is provided', () => {
    renderHook(() => useDocumentTitle())
    expect(document.title).toBe('Omni Hub')
  })

  it('prefixes the translated title with the app name', () => {
    renderHook(() => useDocumentTitle('notFound.title'))
    expect(document.title).toBe('Page Not Found - Omni Hub')
  })
})
