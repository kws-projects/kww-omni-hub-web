import type { HotkeyCommand } from '@/config/hotkeys'
import { commands } from '@/config/hotkeys'
import { matchesShortcut } from '@/lib/hotkeys'
import type { ReactNode } from 'react'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useNavigate } from 'react-router-dom'

type ActionHandler = () => void

interface HotkeyContextValue {
  commands: HotkeyCommand[]
  commandPaletteOpen: boolean
  setCommandPaletteOpen: (open: boolean) => void
  sidebarCollapsed: boolean
  setSidebarCollapsed: (collapsed: boolean) => void
  executeCommand: (command: HotkeyCommand) => void
  registerHandler: (fn: string, handler: ActionHandler) => () => void
}

const HotkeyContext = createContext<HotkeyContextValue | undefined>(undefined)

export function useHotkeys() {
  const context = useContext(HotkeyContext)
  if (!context) {
    throw new Error('useHotkeys must be used within a HotkeyProvider')
  }
  return context
}

const SIDEBAR_STORAGE_KEY = 'sidebar-collapsed'

export function HotkeyProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsedState] = useState(() => {
    const stored = localStorage.getItem(SIDEBAR_STORAGE_KEY)
    if (stored === null) return true
    return stored === 'true'
  })

  const handlersRef = useRef<Map<string, ActionHandler>>(new Map())
  const stateRef = useRef({ sidebarCollapsed, commandPaletteOpen })
  stateRef.current = { sidebarCollapsed, commandPaletteOpen }

  const setSidebarCollapsed = useCallback((collapsed: boolean) => {
    setSidebarCollapsedState(collapsed)
    localStorage.setItem(SIDEBAR_STORAGE_KEY, String(collapsed))
  }, [])

  const registerHandler = useCallback((fn: string, handler: ActionHandler) => {
    handlersRef.current.set(fn, handler)
    return () => {
      handlersRef.current.delete(fn)
    }
  }, [])

  const executeCommand = useCallback(
    (command: HotkeyCommand) => {
      if (command.action.type === 'navigate') {
        navigate(command.action.to)
        setCommandPaletteOpen(false)
      } else if (command.action.type === 'function') {
        const handler = handlersRef.current.get(command.action.fn)
        if (handler) {
          handler()
        }
        // Don't close palette for openCommandPalette — it handles its own toggle
        if (command.action.fn !== 'openCommandPalette') {
          setCommandPaletteOpen(false)
        }
      }
    },
    [navigate]
  )

  handlersRef.current.set('openCommandPalette', () =>
    setCommandPaletteOpen(prev => !prev)
  )
  handlersRef.current.set('toggleSidebar', () =>
    setSidebarCollapsed(!stateRef.current.sidebarCollapsed)
  )

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const isInput =
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement ||
        event.target instanceof HTMLSelectElement

      if (isInput) {
        const paletteCmd = commands.find(
          cmd => cmd.id === 'open-command-palette'
        )
        if (
          paletteCmd?.shortcut &&
          matchesShortcut(event, paletteCmd.shortcut)
        ) {
          event.preventDefault()
          setCommandPaletteOpen(prev => !prev)
        }
        return
      }

      for (const command of commands) {
        if (command.shortcut && matchesShortcut(event, command.shortcut)) {
          event.preventDefault()
          executeCommand(command)
          return
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [executeCommand])

  const value = useMemo<HotkeyContextValue>(
    () => ({
      commands,
      commandPaletteOpen,
      setCommandPaletteOpen,
      sidebarCollapsed,
      setSidebarCollapsed,
      executeCommand,
      registerHandler,
    }),
    [
      commandPaletteOpen,
      sidebarCollapsed,
      setSidebarCollapsed,
      executeCommand,
      registerHandler,
    ]
  )

  return (
    <HotkeyContext.Provider value={value}>{children}</HotkeyContext.Provider>
  )
}
