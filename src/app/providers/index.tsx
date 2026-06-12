import '@/i18n/config'

import type { ReactNode } from 'react'

import { QueryProvider } from './QueryProvider'
import { ThemeProvider } from './ThemeProvider'

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider defaultTheme="system">
      <QueryProvider>{children}</QueryProvider>
    </ThemeProvider>
  )
}
