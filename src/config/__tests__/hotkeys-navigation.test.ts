import { describe, expect, it } from 'vitest'

import { commands } from '../hotkeys'
import { navigation } from '../navigation'

describe('hotkeys commands', () => {
  it('defines unique command ids', () => {
    const ids = commands.map(c => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('includes required app and navigation commands', () => {
    const ids = commands.map(c => c.id)
    expect(ids).toEqual(
      expect.arrayContaining([
        'open-command-palette',
        'toggle-sidebar',
        'toggle-theme',
        'nav-home',
        'nav-gpx-editor',
      ])
    )
  })

  it('uses sequential meta+number shortcuts for navigation', () => {
    const nav = commands.filter(c => c.group === 'navigation')
    expect(nav[0].shortcut).toEqual(['meta', '1'])
    expect(nav[1].shortcut).toEqual(['meta', '2'])
  })
})

describe('navigation', () => {
  it('matches command palette navigation targets', () => {
    expect(navigation.map(n => n.href)).toEqual(['/', '/gpx-editor'])
    expect(navigation[0].shortcut).toEqual(['meta', '1'])
    expect(navigation[1].shortcut).toEqual(['meta', '2'])
  })
})
