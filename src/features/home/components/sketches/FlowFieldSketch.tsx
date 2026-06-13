import p5 from 'p5'
import { useEffect, useRef } from 'react'

const SCALE = 28
const PARTICLE_COUNT = 80
const FRAME_RATE = 30
const PRESIMULATE_FRAMES = 200

function isDark(): boolean {
  return document.documentElement.classList.contains('dark')
}

/**
 * Refined flow-field with smooth, long trails and subtle hue variation.
 * Dark mode: soft pastel trails on dark background
 * Light mode: muted cool trails on white background
 * Lifecycle-managed: pauses off-screen/tab hidden, removes on unmount.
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
        hueOffset: number
      }[] = []

      s.setup = () => {
        const canvas = s.createCanvas(
          container.offsetWidth,
          container.offsetHeight
        )
        canvas.parent(container)
        s.frameRate(FRAME_RATE)
        s.colorMode(s.HSB, 360, 100, 100, 100)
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
            speed: s.random(0.4, 1.0),
            hueOffset: s.random(360),
          })
        }

        clearBackground(s)
        presimulate(s)
      }

      function presimulate(sketch: p5) {
        const dark = isDark()
        for (let frame = 0; frame < PRESIMULATE_FRAMES; frame++) {
          sketch.colorMode(sketch.RGB, 255)
          sketch.noStroke()
          if (dark) {
            sketch.fill(9, 9, 11, 18)
          } else {
            sketch.fill(255, 255, 255, 22)
          }
          sketch.rect(0, 0, sketch.width, sketch.height)
          sketch.colorMode(sketch.HSB, 360, 100, 100, 100)

          for (const p of particles) {
            const safeCol = Math.max(
              0,
              Math.min(Math.floor(p.x / SCALE), cols - 1)
            )
            const safeRow = Math.max(
              0,
              Math.min(Math.floor(p.y / SCALE), rows - 1)
            )
            const angle =
              sketch.noise(safeCol * 0.06, safeRow * 0.06, zOff) *
              sketch.TWO_PI *
              2

            p.prevX = p.x
            p.prevY = p.y
            p.x += Math.cos(angle) * p.speed
            p.y += Math.sin(angle) * p.speed

            if (
              p.x < -10 ||
              p.x > sketch.width + 10 ||
              p.y < -10 ||
              p.y > sketch.height + 10
            ) {
              p.x = sketch.random(sketch.width)
              p.y = sketch.random(sketch.height)
              p.prevX = p.x
              p.prevY = p.y
            }

            const hue = (p.hueOffset + zOff * 80) % 360
            if (dark) {
              sketch.stroke(hue, 15, 90, 10)
            } else {
              sketch.stroke(hue, 20, 30, 6)
            }
            sketch.strokeWeight(0.8)
            sketch.line(p.prevX, p.prevY, p.x, p.y)
          }

          zOff += 0.0005
        }
      }

      function clearBackground(sketch: p5) {
        sketch.colorMode(sketch.RGB, 255)
        if (isDark()) {
          sketch.background(9, 9, 11)
        } else {
          sketch.background(255, 255, 255)
        }
        sketch.colorMode(sketch.HSB, 360, 100, 100, 100)
      }

      s.draw = () => {
        const dark = isDark()

        s.colorMode(s.RGB, 255)
        s.noStroke()
        if (dark) {
          s.fill(9, 9, 11, 18)
        } else {
          s.fill(255, 255, 255, 22)
        }
        s.rect(0, 0, s.width, s.height)
        s.colorMode(s.HSB, 360, 100, 100, 100)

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
            s.noise(safeCol * 0.06, safeRow * 0.06, zOff) * s.TWO_PI * 2

          const dx = p.x - mx
          const dy = p.y - my
          const distSq = dx * dx + dy * dy
          if (distSq < 22000) {
            const force = 1 - Math.sqrt(distSq) / 148
            angle += Math.atan2(dy, dx) * force * 0.6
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

          const hue = (p.hueOffset + zOff * 80) % 360
          if (dark) {
            s.stroke(hue, 15, 90, 10)
          } else {
            s.stroke(hue, 20, 30, 6)
          }
          s.strokeWeight(0.8)
          s.line(p.prevX, p.prevY, p.x, p.y)
        }

        zOff += 0.0005
      }

      s.windowResized = () => {
        if (container) {
          s.resizeCanvas(container.offsetWidth, container.offsetHeight)
          cols = Math.floor(s.width / SCALE)
          rows = Math.floor(s.height / SCALE)
          clearBackground(s)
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
