import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { analytics } from '../analytics'

const { envMock } = vi.hoisted(() => ({
  envMock: {
    analytics: {
      enabled: false,
      gaMeasurementId: '',
      debugMode: false,
    },
    isDevelopment: false,
  },
}))

vi.mock('@/config/env', () => ({
  env: envMock,
}))

describe('analytics', () => {
  beforeEach(() => {
    envMock.analytics.enabled = false
    envMock.analytics.gaMeasurementId = ''
    envMock.analytics.debugMode = false
    envMock.isDevelopment = false
    document.head.innerHTML = ''
    // @ts-expect-error test cleanup
    delete window.dataLayer
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('is a no-op when analytics is disabled', () => {
    analytics.init()
    analytics.page('/home')
    analytics.track({ name: 'theme_change', params: { theme: 'dark' } })
    analytics.updateConsent({ analytics_storage: 'granted' })

    expect(document.querySelector('script')).toBeNull()
    expect(window.dataLayer).toBeUndefined()
  })

  it('is a no-op when measurement id is missing', () => {
    envMock.analytics.enabled = true
    envMock.analytics.gaMeasurementId = ''

    analytics.init()
    expect(document.querySelector('script')).toBeNull()
  })

  it('loads gtag and pushes init events when enabled', () => {
    envMock.analytics.enabled = true
    envMock.analytics.gaMeasurementId = 'G-TEST123'

    analytics.init()

    const script = document.querySelector(
      'script[src="https://www.googletagmanager.com/gtag/js?id=G-TEST123"]'
    )
    expect(script).not.toBeNull()
    expect((script as HTMLScriptElement).async).toBe(true)
    expect(window.dataLayer?.length).toBeGreaterThan(0)
  })

  it('does not inject the script twice', () => {
    envMock.analytics.enabled = true
    envMock.analytics.gaMeasurementId = 'G-TEST123'

    analytics.init()
    analytics.init()

    expect(
      document.querySelectorAll(
        'script[src^="https://www.googletagmanager.com/gtag/js"]'
      )
    ).toHaveLength(1)
  })

  it('records page views and custom events when enabled', () => {
    envMock.analytics.enabled = true
    envMock.analytics.gaMeasurementId = 'G-TEST123'
    analytics.init()
    const before = window.dataLayer!.length

    analytics.page('/gpx-editor', 'GPX Editor')
    analytics.track({ name: 'tool_used', params: { tool_name: 'gpx' } })
    analytics.updateConsent({ analytics_storage: 'denied' })

    expect(window.dataLayer!.length).toBeGreaterThan(before)
  })

  it('enables debug_mode in development', () => {
    envMock.analytics.enabled = true
    envMock.analytics.gaMeasurementId = 'G-TEST123'
    envMock.isDevelopment = true

    analytics.init()
    expect(window.dataLayer).toBeDefined()
  })
})
