const isMac =
  typeof navigator !== 'undefined' &&
  /Mac|iPhone|iPad|iPod/.test(navigator.platform)

const keyDisplayMap: Record<string, string> = {
  meta: isMac ? '\u2318' : 'Ctrl',
  shift: isMac ? '\u21E7' : 'Shift',
  alt: isMac ? '\u2325' : 'Alt',
  ctrl: isMac ? '\u2303' : 'Ctrl',
  enter: '\u21B5',
  escape: 'Esc',
  backspace: '\u232B',
  delete: '\u2326',
  arrowup: '\u2191',
  arrowdown: '\u2193',
  arrowleft: '\u2190',
  arrowright: '\u2192',
}

export function formatShortcut(keys: string[]): string[] {
  return keys.map(key => {
    const lower = key.toLowerCase()
    if (keyDisplayMap[lower]) return keyDisplayMap[lower]
    return key.toUpperCase()
  })
}

export function matchesShortcut(
  event: KeyboardEvent,
  shortcut: string[]
): boolean {
  const modifiers = {
    meta: event.metaKey || event.ctrlKey,
    shift: event.shiftKey,
    alt: event.altKey,
    ctrl: event.ctrlKey,
  }

  const keys = shortcut.map(k => k.toLowerCase())
  const nonModifierKeys = keys.filter(
    k => !['meta', 'shift', 'alt', 'ctrl'].includes(k)
  )
  const requiredModifiers = keys.filter(k =>
    ['meta', 'shift', 'alt', 'ctrl'].includes(k)
  )

  for (const mod of requiredModifiers) {
    if (!modifiers[mod as keyof typeof modifiers]) return false
  }

  if (!requiredModifiers.includes('shift') && event.shiftKey) return false
  if (
    !requiredModifiers.includes('meta') &&
    !requiredModifiers.includes('ctrl') &&
    (event.metaKey || event.ctrlKey)
  )
    return false
  if (!requiredModifiers.includes('alt') && event.altKey) return false

  if (nonModifierKeys.length === 0) return false

  const pressedKey = event.key.toLowerCase()
  return nonModifierKeys.includes(pressedKey)
}
