import type { LucideIcon } from 'lucide-react'
import { Home, Map, Moon, PanelLeft, Search } from 'lucide-react'

export interface HotkeyCommand {
  id: string
  labelKey: string
  shortcut?: string[]
  action: { type: 'navigate'; to: string } | { type: 'function'; fn: string }
  group: string
  icon?: LucideIcon
}

export const commands: HotkeyCommand[] = [
  {
    id: 'open-command-palette',
    labelKey: 'commands.openCommandPalette',
    shortcut: ['meta', 'k'],
    action: { type: 'function', fn: 'openCommandPalette' },
    group: 'app',
    icon: Search,
  },
  {
    id: 'toggle-sidebar',
    labelKey: 'commands.toggleSidebar',
    shortcut: ['meta', 'b'],
    action: { type: 'function', fn: 'toggleSidebar' },
    group: 'app',
    icon: PanelLeft,
  },
  {
    id: 'toggle-theme',
    labelKey: 'commands.toggleTheme',
    shortcut: ['meta', 'shift', 'd'],
    action: { type: 'function', fn: 'toggleTheme' },
    group: 'app',
    icon: Moon,
  },
  {
    id: 'nav-home',
    labelKey: 'nav.home',
    shortcut: ['meta', '1'],
    action: { type: 'navigate', to: '/' },
    group: 'navigation',
    icon: Home,
  },
  {
    id: 'nav-gpx-editor',
    labelKey: 'nav.gpxEditor',
    shortcut: ['meta', '2'],
    action: { type: 'navigate', to: '/gpx-editor' },
    group: 'navigation',
    icon: Map,
  },
]
