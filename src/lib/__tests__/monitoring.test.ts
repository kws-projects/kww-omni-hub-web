import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { monitoring } from '../monitoring'

const { envMock, sentryMocks } = vi.hoisted(() => ({
  envMock: {
    monitoring: {
      enabled: false,
      sentryDsn: '',
      sentryEnvironment: 'test',
      sentryRelease: 'test@1.0.0',
      tracesSampleRate: 0.1,
      replaysSampleRate: 0,
      replaysOnErrorSampleRate: 1,
    },
    isDevelopment: true,
  },
  sentryMocks: {
    init: vi.fn(),
    captureException: vi.fn(),
    captureMessage: vi.fn(),
    addBreadcrumb: vi.fn(),
    setTag: vi.fn(),
    withScope: vi.fn((cb: (scope: unknown) => void) => {
      cb({
        setTag: vi.fn(),
        setExtra: vi.fn(),
        setLevel: vi.fn(),
        setFingerprint: vi.fn(),
      })
    }),
    reactErrorHandler: vi.fn(() => vi.fn()),
    reactRouterV7BrowserTracingIntegration: vi.fn(() => ({})),
    replayIntegration: vi.fn(() => ({})),
  },
}))

vi.mock('@/config/env', () => ({
  env: envMock,
}))

vi.mock('@sentry/react', () => sentryMocks)

vi.mock('react-router-dom', () => ({
  createRoutesFromChildren: vi.fn(),
  matchRoutes: vi.fn(),
  useLocation: vi.fn(),
  useNavigationType: vi.fn(),
}))

describe('monitoring', () => {
  beforeEach(() => {
    envMock.monitoring.enabled = false
    envMock.monitoring.sentryDsn = ''
    envMock.isDevelopment = true
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('skips init when monitoring is disabled', () => {
    monitoring.init()
    expect(sentryMocks.init).not.toHaveBeenCalled()
  })

  it('initializes Sentry when enabled with a DSN', () => {
    envMock.monitoring.enabled = true
    envMock.monitoring.sentryDsn = 'https://example.ingest.sentry.io/1'

    monitoring.init()

    expect(sentryMocks.init).toHaveBeenCalledOnce()
    expect(sentryMocks.init.mock.calls[0][0]).toMatchObject({
      dsn: 'https://example.ingest.sentry.io/1',
      environment: 'test',
      release: 'test@1.0.0',
    })
  })

  it('logs and skips capture when disabled', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    monitoring.captureException(new Error('boom'), { tags: { a: 'b' } })
    monitoring.captureMessage('hello')
    monitoring.addBreadcrumb({ category: 'ui', message: 'click' })
    monitoring.setTag('env', 'test')

    expect(errorSpy).toHaveBeenCalled()
    expect(warnSpy).toHaveBeenCalled()
    expect(sentryMocks.captureException).not.toHaveBeenCalled()
    expect(sentryMocks.captureMessage).not.toHaveBeenCalled()
    expect(sentryMocks.addBreadcrumb).not.toHaveBeenCalled()
    expect(sentryMocks.setTag).not.toHaveBeenCalled()
  })

  it('forwards capture calls to Sentry when enabled', () => {
    envMock.monitoring.enabled = true
    envMock.monitoring.sentryDsn = 'https://example.ingest.sentry.io/1'

    monitoring.captureException(new Error('boom'), {
      tags: { boundary: 'test' },
      extras: { foo: 'bar' },
      level: 'error',
      fingerprint: ['fp'],
    })
    monitoring.captureMessage('hello', { level: 'warning', tags: { a: '1' } })
    monitoring.addBreadcrumb({
      category: 'nav',
      message: 'route',
      level: 'info',
      data: { path: '/' },
    })
    monitoring.setTag('release', '1')

    expect(sentryMocks.captureException).toHaveBeenCalled()
    expect(sentryMocks.captureMessage).toHaveBeenCalledWith('hello', 'warning')
    expect(sentryMocks.addBreadcrumb).toHaveBeenCalled()
    expect(sentryMocks.setTag).toHaveBeenCalledWith('release', '1')
  })

  it('returns console handlers when disabled', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const handlers = monitoring.getReactErrorHandlers()

    handlers.onUncaughtError(new Error('u'), {
      componentStack: 'stack',
    } as React.ErrorInfo)
    handlers.onCaughtError(new Error('c'), {
      componentStack: 'stack',
    } as React.ErrorInfo)
    handlers.onRecoverableError(new Error('r'), {
      componentStack: 'stack',
    } as React.ErrorInfo)

    expect(errorSpy).toHaveBeenCalledTimes(3)
  })

  it('returns Sentry handlers when enabled', () => {
    envMock.monitoring.enabled = true
    envMock.monitoring.sentryDsn = 'https://example.ingest.sentry.io/1'

    const handlers = monitoring.getReactErrorHandlers()
    expect(sentryMocks.reactErrorHandler).toHaveBeenCalled()
    expect(handlers.onUncaughtError).toBeTypeOf('function')
  })
})
