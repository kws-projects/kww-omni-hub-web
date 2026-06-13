import { describe, expect, it } from 'vitest'

import { formatShortcut, matchesShortcut } from '../hotkeys'

function createKeyboardEvent(
  key: string,
  modifiers: {
    meta?: boolean
    ctrl?: boolean
    shift?: boolean
    alt?: boolean
  } = {}
): KeyboardEvent {
  return new KeyboardEvent('keydown', {
    key,
    metaKey: modifiers.meta ?? false,
    ctrlKey: modifiers.ctrl ?? false,
    shiftKey: modifiers.shift ?? false,
    altKey: modifiers.alt ?? false,
  })
}

describe('matchesShortcut', () => {
  it('matches meta+k (Cmd+K for command palette)', () => {
    const event = createKeyboardEvent('k', { meta: true })
    expect(matchesShortcut(event, ['meta', 'k'])).toBe(true)
  })

  it('matches meta+b (Cmd+B for sidebar toggle)', () => {
    const event = createKeyboardEvent('b', { meta: true })
    expect(matchesShortcut(event, ['meta', 'b'])).toBe(true)
  })

  it('matches meta+shift+d (toggle theme)', () => {
    const event = createKeyboardEvent('d', { meta: true, shift: true })
    expect(matchesShortcut(event, ['meta', 'shift', 'd'])).toBe(true)
  })

  it('does not match when extra shift is pressed', () => {
    const event = createKeyboardEvent('k', { meta: true, shift: true })
    expect(matchesShortcut(event, ['meta', 'k'])).toBe(false)
  })

  it('does not match when extra alt is pressed', () => {
    const event = createKeyboardEvent('k', { meta: true, alt: true })
    expect(matchesShortcut(event, ['meta', 'k'])).toBe(false)
  })

  it('does not match when required modifier is missing', () => {
    const event = createKeyboardEvent('k', {})
    expect(matchesShortcut(event, ['meta', 'k'])).toBe(false)
  })

  it('does not match when wrong key is pressed', () => {
    const event = createKeyboardEvent('j', { meta: true })
    expect(matchesShortcut(event, ['meta', 'k'])).toBe(false)
  })

  it('treats ctrl as meta (for Windows/Linux compatibility)', () => {
    const event = createKeyboardEvent('k', { ctrl: true })
    expect(matchesShortcut(event, ['meta', 'k'])).toBe(true)
  })

  it('matches meta+1 for navigation shortcuts', () => {
    const event = createKeyboardEvent('1', { meta: true })
    expect(matchesShortcut(event, ['meta', '1'])).toBe(true)
  })

  it('is case-insensitive for the key', () => {
    const event = createKeyboardEvent('K', { meta: true })
    expect(matchesShortcut(event, ['meta', 'k'])).toBe(true)
  })

  it('returns false for empty shortcut', () => {
    const event = createKeyboardEvent('k', { meta: true })
    expect(matchesShortcut(event, ['meta'])).toBe(false)
  })
})

describe('formatShortcut', () => {
  it('formats meta key as ⌘ on Mac', () => {
    const result = formatShortcut(['meta', 'k'])
    expect(result).toContain('K')
    // meta maps to either ⌘ (Mac) or Ctrl depending on platform
    expect(result[0]).toMatch(/⌘|Ctrl/)
  })

  it('formats shift key', () => {
    const result = formatShortcut(['meta', 'shift', 'd'])
    expect(result.length).toBe(3)
    expect(result[2]).toBe('D')
  })

  it('uppercases non-modifier keys', () => {
    const result = formatShortcut(['b'])
    expect(result[0]).toBe('B')
  })
})
