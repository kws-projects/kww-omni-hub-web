import { useEffect, useRef, useState } from 'react'

const MIN_DISPLAY_MS = 250

export function NavigationProgress({ loading }: { loading: boolean }) {
  const [progress, setProgress] = useState(0)
  const [visible, setVisible] = useState(false)
  const intervalRef = useRef<ReturnType<typeof setInterval>>(null)
  const startTimeRef = useRef(0)

  useEffect(() => {
    if (loading) {
      setProgress(15)
      setVisible(true)
      startTimeRef.current = Date.now()

      let current = 15
      intervalRef.current = setInterval(() => {
        current += (90 - current) * 0.08
        setProgress(current)
      }, 80)
    } else if (visible) {
      if (intervalRef.current) clearInterval(intervalRef.current)

      const elapsed = Date.now() - startTimeRef.current
      const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed)

      const finishTimer = setTimeout(() => {
        setProgress(100)
        const fadeTimer = setTimeout(() => {
          setVisible(false)
          setProgress(0)
        }, 250)
        return () => clearTimeout(fadeTimer)
      }, remaining)

      return () => clearTimeout(finishTimer)
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [loading, visible])

  if (!visible) return null

  return (
    <div className="fixed top-0 left-0 right-0 z-[60] h-[3px]">
      <div
        className="h-full rounded-r-full bg-primary shadow-[0_0_8px_rgba(99,102,241,0.5)] transition-all duration-150 ease-out"
        style={{
          width: `${progress}%`,
          opacity: progress >= 100 ? 0 : 1,
          transition:
            progress >= 100
              ? 'width 150ms ease-out, opacity 250ms ease-out 50ms'
              : 'width 150ms ease-out',
        }}
      />
    </div>
  )
}
