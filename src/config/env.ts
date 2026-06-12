/**
 * Typed access to environment variables.
 *
 * Only variables prefixed with `VITE_` are exposed to the client by Vite.
 * Add new variables here (and to `.env.example`) so usage stays type-safe and
 * discoverable across the app.
 */
export const env = {
  appName: import.meta.env.VITE_APP_NAME ?? 'KWW Omni Hub',
  appVersion: import.meta.env.VITE_APP_VERSION ?? '',
  mode: import.meta.env.MODE,
  isProduction: import.meta.env.PROD,
  isDevelopment: import.meta.env.DEV,
} as const
