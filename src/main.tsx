import './index.css'

import { App } from '@/app/App'
import { analytics } from '@/lib/analytics'
import { monitoring } from '@/lib/monitoring'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

monitoring.init()
analytics.init()

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element "#root" was not found in the document.')
}

createRoot(rootElement, monitoring.getReactErrorHandlers()).render(
  <StrictMode>
    <App />
  </StrictMode>
)
