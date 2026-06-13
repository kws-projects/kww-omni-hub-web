import p5 from 'p5'
import { useEffect, useRef } from 'react'

const SCALE = 24
const PARTICLE_COUNT = 60
const FRAME_RATE = 30

function isDark(): boolean {
  return document.documentElement.classList.contains('dark')
}

/**
 * A subtle flow-field particle animation.
 * Renders differently for dark/light:
 * - Dark: faint light particles on dark background
 * - Light: faint dark particles on light background
 * Uses IntersectionObserver + visibilitychange to pause when not visible.
 */
export function FlowFieldSketch() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    let instance: p5 | null = null

    const sketch = (s: p5) => {
      let cols: number
      let rows: number
      let zOff = 0
      const particles: {
        x: number
        y: number
        prevX: number
        prevY: number
        speed: number
      }[] = []

      s.setup = () => {
        const canvas = s.createCanvas(
          container.offsetWidth,
          container.offsetHeight
        )
        canvas.parent(container)
        s.frameRate(FRAME_RATE)
        cols = Math.floor(s.width / SCALE)
        rows = Math.floor(s.height / SCALE)

        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const px = s.random(s.width)
          const py = s.random(s.height)
          particles.push({
            x: px,
            y: py,
            prevX: px,
            prevY: py,
            speed: s.random(0.3, 1.2),
          })
        }

        if (isDark()) {
          s.background(9, 9, 11)
        } else {
          s.background(255, 255, 255)
        }
      }

      s.draw = () => {
        const dark = isDark()

        s.noStroke()
        if (dark) {
          s.fill(9, 9, 11, 20)
        } else {
          s.fill(255, 255, 255, 28)
        }
        s.rect(0, 0, s.width, s.height)

        const mx = s.mouseX
        const my = s.mouseY

        for (const p of particles) {
          const safeCol = Math.max(
            0,
            Math.min(Math.floor(p.x / SCALE), cols - 1)
          )
          const safeRow = Math.max(
            0,
            Math.min(Math.floor(p.y / SCALE), rows - 1)
          )

          let angle =
            s.noise(safeCol * 0.08, safeRow * 0.08, zOff) * s.TWO_PI * 2

          const dx = p.x - mx
          const dy = p.y - my
          const distSq = dx * dx + dy * dy
          if (distSq < 20000) {
            const force = 1 - Math.sqrt(distSq) / 141
            angle += Math.atan2(dy, dx) * force * 0.8
          }

          p.prevX = p.x
          p.prevY = p.y
          p.x += Math.cos(angle) * p.speed
          p.y += Math.sin(angle) * p.speed

          if (
            p.x < -10 ||
            p.x > s.width + 10 ||
            p.y < -10 ||
            p.y > s.height + 10
          ) {
            p.x = s.random(s.width)
            p.y = s.random(s.height)
            p.prevX = p.x
            p.prevY = p.y
          }

          if (dark) {
            s.stroke(255, 255, 255, 25)
          } else {
            s.stroke(0, 0, 0, 15)
          }
          s.strokeWeight(0.6)
          s.line(p.prevX, p.prevY, p.x, p.y)
        }

        zOff += 0.0006
      }

      s.windowResized = () => {
        if (container) {
          s.resizeCanvas(container.offsetWidth, container.offsetHeight)
          if (isDark()) {
            s.background(9, 9, 11)
          } else {
            s.background(255, 255, 255)
          }
        }
      }
    }

    instance = new p5(sketch)

    const handleVisibility = () => {
      if (!instance) return
      if (document.hidden) {
        instance.noLoop()
      } else {
        instance.loop()
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!instance) return
        if (entry.isIntersecting) {
          instance.loop()
        } else {
          instance.noLoop()
        }
      },
      { threshold: 0.05 }
    )
    observer.observe(container)

    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      observer.disconnect()
      instance?.remove()
      instance = null
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 -z-10 pointer-events-none"
      aria-hidden="true"
    />
  )
}
