import { analytics } from '@/lib/analytics'
import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/**
 * Sends a GA4 `page_view` event on each route change.
 * Mount once inside a component with router context.
 */
export function usePageTracking() {
  const location = useLocation()

  useEffect(() => {
    analytics.page(location.pathname + location.search)
  }, [location.pathname, location.search])
}
