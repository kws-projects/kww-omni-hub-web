import { CommandPalette } from '@/components/ui/CommandPalette'
import { HotkeyProvider, useHotkeys } from '@/components/ui/HotkeyProvider'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { SuspenseWithProgress } from '@/components/ui/SuspenseWithProgress'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { Tooltip } from '@/components/ui/Tooltip'
import { navigation } from '@/config/navigation'
import { useMediaQuery } from '@/hooks/useMediaQuery'
import { usePageTracking } from '@/hooks/usePageTracking'
import { formatShortcut } from '@/lib/hotkeys'
import { cn } from '@/lib/utils'
import { Menu, PanelLeftClose, PanelLeftOpen, Search, X } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useLocation } from 'react-router-dom'

export function RootLayout() {
  return (
    <HotkeyProvider>
      <RootLayoutInner />
    </HotkeyProvider>
  )
}

function RootLayoutInner() {
  const { t } = useTranslation()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const {
    sidebarCollapsed,
    setSidebarCollapsed,
    setCommandPaletteOpen,
    registerHandler,
  } = useHotkeys()
  usePageTracking()

  // Collapse is a desktop-only feature; below lg the drawer is always expanded
  const isDesktop = useMediaQuery('(min-width: 1024px)')
  const effectiveCollapsed = isDesktop && sidebarCollapsed

  // The toggle-sidebar shortcut collapses the rail on desktop, but on mobile
  // there is no rail — it must open/close the off-canvas drawer instead.
  registerHandler('toggleSidebar', () => {
    if (isDesktop) {
      setSidebarCollapsed(!sidebarCollapsed)
    } else {
      setMobileOpen(prev => !prev)
    }
  })

  return (
    <div className="flex h-screen">
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex shrink-0 flex-col overflow-hidden border-r border-sidebar-border bg-sidebar-background transition-[width,translate] duration-200 ease-in-out lg:sticky lg:top-0 lg:h-screen',
          effectiveCollapsed ? 'w-16' : 'w-64',
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        )}
      >
        <div
          className={cn(
            'flex h-14 items-center border-b border-sidebar-border',
            effectiveCollapsed ? 'justify-center px-2' : 'justify-between px-4'
          )}
        >
          {!effectiveCollapsed && (
            <Link
              to="/"
              className="text-lg font-semibold text-sidebar-foreground truncate"
            >
              {t('app.name')}
            </Link>
          )}
          <button
            onClick={() => setMobileOpen(false)}
            className={cn(
              'inline-flex size-8 items-center justify-center rounded-md text-sidebar-muted-foreground hover:text-sidebar-foreground lg:hidden',
              effectiveCollapsed && 'hidden'
            )}
            aria-label={t('common.close')}
          >
            <X className="size-5" />
          </button>
          <Tooltip
            label={t('commands.toggleSidebar')}
            shortcut={['meta', 'b']}
            side="right"
          >
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="hidden lg:inline-flex size-8 items-center justify-center rounded-md text-sidebar-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
              aria-label={t('commands.toggleSidebar')}
            >
              {sidebarCollapsed ? (
                <PanelLeftOpen className="size-4" />
              ) : (
                <PanelLeftClose className="size-4" />
              )}
            </button>
          </Tooltip>
        </div>

        <div className="px-2 pt-3 pb-1">
          {effectiveCollapsed ? (
            <Tooltip
              label={t('commandPalette.placeholder')}
              shortcut={['meta', 'k']}
              side="right"
            >
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="flex w-full items-center justify-center rounded-md border border-sidebar-border bg-sidebar-background p-2 text-sidebar-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
                aria-label={t('commands.openCommandPalette')}
              >
                <Search className="size-4" />
              </button>
            </Tooltip>
          ) : (
            <button
              onClick={() => setCommandPaletteOpen(true)}
              className="flex w-full items-center gap-2 whitespace-nowrap overflow-hidden rounded-md border border-sidebar-border bg-sidebar-background px-3 py-1.5 text-sm text-sidebar-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground"
            >
              <Search className="size-3.5 shrink-0" />
              <span className="flex-1 text-left truncate">
                {t('commandPalette.placeholder')}
              </span>
              <span className="hidden sm:inline-flex items-center gap-1">
                {formatShortcut(['meta', 'k']).map((key, i) => (
                  <kbd
                    key={i}
                    className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                  >
                    {key}
                  </kbd>
                ))}
              </span>
            </button>
          )}
        </div>

        <nav className="flex-1 space-y-1 px-2 py-3">
          {navigation.map(item => {
            const isActive = location.pathname === item.href
            return (
              <Tooltip
                key={item.href}
                label={t(item.key)}
                shortcut={item.shortcut}
                side="right"
              >
                <Link
                  to={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    'flex items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    effectiveCollapsed && 'justify-center px-2',
                    isActive
                      ? 'bg-sidebar-accent text-sidebar-accent-foreground'
                      : 'text-sidebar-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                  )}
                >
                  <item.icon className="size-4 shrink-0" />
                  {!effectiveCollapsed && t(item.key)}
                </Link>
              </Tooltip>
            )
          })}
        </nav>

        <div
          className={cn(
            'overflow-hidden border-t border-sidebar-border px-2 py-4',
            effectiveCollapsed && 'flex flex-col items-center gap-2'
          )}
        >
          {effectiveCollapsed ? (
            <ThemeToggle />
          ) : (
            <div className="flex items-center gap-2 whitespace-nowrap">
              <LanguageSwitcher className="flex-1" />
              <ThemeToggle />
            </div>
          )}
        </div>
      </aside>

      <div className="flex flex-1 flex-col min-h-0 min-w-0">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="inline-flex size-9 items-center justify-center rounded-md border border-input bg-background shadow-sm hover:bg-accent"
            aria-label={t('common.openMenu')}
          >
            <Menu className="size-5" />
          </button>
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="flex flex-1 items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-sm text-muted-foreground shadow-sm hover:bg-accent"
          >
            <Search className="size-3.5 shrink-0" />
            <span className="truncate">{t('commandPalette.placeholder')}</span>
          </button>
        </header>

        <main className="flex-1 min-h-0 min-w-0">
          <SuspenseWithProgress>
            <Outlet />
          </SuspenseWithProgress>
        </main>
      </div>

      <CommandPalette />
    </div>
  )
}
