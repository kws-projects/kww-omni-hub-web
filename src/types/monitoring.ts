/**
 * Typed definitions for the monitoring / error-tracking layer.
 * Keeps Sentry-specific types out of feature code.
 */

export type Severity = 'fatal' | 'error' | 'warning' | 'info' | 'debug'

export interface ErrorContext {
  tags?: Record<string, string>
  extras?: Record<string, unknown>
  level?: Severity
  fingerprint?: string[]
}

export interface MonitoringUser {
  id: string
  email?: string
  username?: string
}

export interface Breadcrumb {
  category: string
  message: string
  level?: Severity
  data?: Record<string, unknown>
}
