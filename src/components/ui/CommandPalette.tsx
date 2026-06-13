import type { HotkeyCommand } from '@/config/hotkeys'
import { formatShortcut } from '@/lib/hotkeys'
import { cn } from '@/lib/utils'
import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useHotkeys } from './HotkeyProvider'

export function CommandPalette() {
  const { t } = useTranslation()
  const {
    commands,
    commandPaletteOpen,
    setCommandPaletteOpen,
    executeCommand,
  } = useHotkeys()
  const [query, setQuery] = useState('')
  const [selectedIndex, setSelectedIndex] = useState(0)
  const [visible, setVisible] = useState(false)
  const [animating, setAnimating] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const filteredCommands = useMemo(() => {
    if (!query) return commands.filter(cmd => cmd.id !== 'open-command-palette')
    const lower = query.toLowerCase()
    return commands
      .filter(cmd => cmd.id !== 'open-command-palette')
      .filter(cmd => t(cmd.labelKey).toLowerCase().includes(lower))
  }, [commands, query, t])

  const groupedCommands = useMemo(() => {
    const groups = new Map<string, HotkeyCommand[]>()
    for (const cmd of filteredCommands) {
      const existing = groups.get(cmd.group) ?? []
      existing.push(cmd)
      groups.set(cmd.group, existing)
    }
    return groups
  }, [filteredCommands])

  useEffect(() => {
    if (commandPaletteOpen) {
      setVisible(true)
      setQuery('')
      setSelectedIndex(0)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnimating(true))
      })
      setTimeout(() => inputRef.current?.focus(), 50)
    } else {
      setAnimating(false)
      const timer = setTimeout(() => setVisible(false), 200)
      return () => clearTimeout(timer)
    }
  }, [commandPaletteOpen])

  useEffect(() => {
    setSelectedIndex(0)
  }, [query])

  useEffect(() => {
    const selected = listRef.current?.querySelector('[data-selected="true"]')
    selected?.scrollIntoView({ block: 'nearest' })
  }, [selectedIndex])

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSelectedIndex(i => Math.min(i + 1, filteredCommands.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSelectedIndex(i => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const cmd = filteredCommands[selectedIndex]
      if (cmd) executeCommand(cmd)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setCommandPaletteOpen(false)
    }
  }

  if (!visible) return null

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[20vh]">
      <div
        className={cn(
          'fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-200',
          animating ? 'opacity-100' : 'opacity-0'
        )}
        onClick={() => setCommandPaletteOpen(false)}
        aria-hidden="true"
      />
      <div
        className={cn(
          'relative w-full max-w-lg overflow-hidden rounded-xl border bg-popover shadow-2xl transition-all duration-200',
          animating
            ? 'opacity-100 scale-100 translate-y-0'
            : 'opacity-0 scale-95 -translate-y-2'
        )}
      >
        <div className="flex items-center border-b px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={t('commandPalette.placeholder')}
            className="flex-1 bg-transparent px-3 py-3 text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
            Esc
          </kbd>
        </div>

        <div ref={listRef} className="max-h-72 overflow-y-auto p-2">
          {filteredCommands.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              {t('commandPalette.noResults')}
            </p>
          ) : (
            Array.from(groupedCommands.entries()).map(([group, cmds]) => (
              <div key={group}>
                <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                  {t(`commands.groups.${group}`)}
                </p>
                {cmds.map(cmd => {
                  const globalIdx = filteredCommands.indexOf(cmd)
                  const isSelected = globalIdx === selectedIndex
                  const Icon = cmd.icon
                  return (
                    <button
                      key={cmd.id}
                      data-selected={isSelected}
                      onClick={() => executeCommand(cmd)}
                      onMouseEnter={() => setSelectedIndex(globalIdx)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                        isSelected
                          ? 'bg-accent text-accent-foreground'
                          : 'text-popover-foreground'
                      )}
                    >
                      {Icon && (
                        <Icon className="size-4 shrink-0 text-muted-foreground" />
                      )}
                      <span className="flex-1 text-left">
                        {t(cmd.labelKey)}
                      </span>
                      {cmd.shortcut && (
                        <span className="flex items-center gap-1">
                          {formatShortcut(cmd.shortcut).map((key, i) => (
                            <kbd
                              key={i}
                              className="rounded border bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
                            >
                              {key}
                            </kbd>
                          ))}
                        </span>
                      )}
                    </button>
                  )
                })}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
