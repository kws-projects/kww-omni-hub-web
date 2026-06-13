import { Home, Map } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  key: string
  href: string
  icon: LucideIcon
  shortcut?: string[]
}

export const navigation: NavItem[] = [
  { key: 'nav.home', href: '/', icon: Home, shortcut: ['meta', '1'] },
  {
    key: 'nav.gpxEditor',
    href: '/gpx-editor',
    icon: Map,
    shortcut: ['meta', '2'],
  },
]
