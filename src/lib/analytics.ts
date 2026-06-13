/**
 * Google Analytics 4 adapter.
 *
 * Wraps the gtag.js API behind a typed interface so feature code never
 * touches the global `gtag` function directly.
 *
 * @see https://developers.google.com/analytics/devguides/collection/ga4
 */

import { env } from '@/config/env'
import type { AnalyticsEvent, ConsentSettings } from '@/types/analytics'

const GTAG_URL = 'https://www.googletagmanager.com/gtag/js'

const isEnabled = () =>
  env.analytics.enabled && Boolean(env.analytics.gaMeasurementId)

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function gtag(..._args: unknown[]) {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer || []
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer.push(arguments)
}

function loadScript(measurementId: string): void {
  if (typeof document === 'undefined') return
  if (document.querySelector(`script[src^="${GTAG_URL}"]`)) return

  const script = document.createElement('script')
  script.src = `${GTAG_URL}?id=${measurementId}`
  script.async = true
  document.head.appendChild(script)
}

export const analytics = {
  init() {
    if (!isEnabled()) return

    const id = env.analytics.gaMeasurementId
    loadScript(id)

    gtag('js', new Date())

    gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    } satisfies ConsentSettings)

    gtag('config', id, {
      send_page_view: false,
      ...(env.analytics.debugMode || env.isDevelopment
        ? { debug_mode: true }
        : {}),
    })
  },

  page(path: string, title?: string) {
    if (!isEnabled()) return
    gtag('event', 'page_view', {
      page_path: path,
      ...(title ? { page_title: title } : {}),
    })
  },

  track({ name, params }: AnalyticsEvent) {
    if (!isEnabled()) return
    gtag('event', name, params ?? {})
  },

  updateConsent(consent: ConsentSettings) {
    if (!isEnabled()) return
    gtag('consent', 'update', consent)
  },
}
