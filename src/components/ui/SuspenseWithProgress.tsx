import {
  Suspense,
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { useLocation } from 'react-router-dom'

import { NavigationProgress } from './NavigationProgress'

const LoadingContext = createContext<{
  setLoading: (v: boolean) => void
}>({ setLoading: () => {} })

interface SuspenseWithProgressProps {
  children: React.ReactNode
}

export function SuspenseWithProgress({ children }: SuspenseWithProgressProps) {
  const [loading, setLoading] = useState(false)
  const location = useLocation()
  const prevPathRef = useRef(location.pathname)
  const ctx = useMemo(() => ({ setLoading }), [])

  // Show progress bar briefly on every route change (even if chunk is cached)
  useEffect(() => {
    if (location.pathname === prevPathRef.current) return
    prevPathRef.current = location.pathname

    setLoading(true)
    const timer = setTimeout(() => setLoading(false), 150)
    return () => clearTimeout(timer)
  }, [location.pathname])

  return (
    <LoadingContext.Provider value={ctx}>
      <NavigationProgress loading={loading} />
      <Suspense fallback={<ProgressFallback />}>
        <div className="h-full animate-in fade-in duration-200">{children}</div>
      </Suspense>
    </LoadingContext.Provider>
  )
}

function ProgressFallback() {
  const { setLoading } = useContext(LoadingContext)

  useLayoutEffect(() => {
    setLoading(true)
    return () => setLoading(false)
  }, [setLoading])

  return null
}
