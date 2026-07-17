import { describe, expect, it } from 'vitest'

import { env } from '../env'

describe('env', () => {
  it('exposes typed app metadata', () => {
    expect(typeof env.appName).toBe('string')
    expect(env.appName.length).toBeGreaterThan(0)
    expect(typeof env.mode).toBe('string')
    expect(typeof env.isProduction).toBe('boolean')
    expect(typeof env.isDevelopment).toBe('boolean')
  })

  it('exposes analytics and monitoring config shapes', () => {
    expect(typeof env.analytics.enabled).toBe('boolean')
    expect(typeof env.analytics.gaMeasurementId).toBe('string')
    expect(typeof env.analytics.debugMode).toBe('boolean')

    expect(typeof env.monitoring.enabled).toBe('boolean')
    expect(typeof env.monitoring.sentryDsn).toBe('string')
    expect(typeof env.monitoring.tracesSampleRate).toBe('number')
    expect(typeof env.monitoring.replaysSampleRate).toBe('number')
    expect(typeof env.monitoring.replaysOnErrorSampleRate).toBe('number')
  })
})
