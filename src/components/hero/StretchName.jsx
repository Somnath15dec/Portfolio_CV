import { useEffect, useRef } from 'react'

const MIN_W = 58
const MAX_W = 150
const MIN_WGHT = 700
const MAX_WGHT = 900
const RADIUS = 260

// Each letter's width axis swells as the cursor gets near it,
// like a magnifier sweeping across a waveform.
export default function StretchName({ lines }) {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    if (!el) return undefined
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const letters = Array.from(el.querySelectorAll('[data-l]'))
    const current = letters.map(() => 0)
    let target = letters.map(() => 0)
    let mouse = null
    let raf = 0

    const measure = () => {
      if (!mouse) {
        target = letters.map(() => 0)
        return
      }
      target = letters.map((l) => {
        const r = l.getBoundingClientRect()
        const d = Math.hypot(mouse.x - (r.left + r.width / 2), mouse.y - (r.top + r.height / 2))
        return Math.max(0, 1 - d / RADIUS)
      })
    }

    const loop = () => {
      measure()
      letters.forEach((l, i) => {
        current[i] += (target[i] - current[i]) * 0.12
        const k = current[i]
        const wdth = MIN_W + (MAX_W - MIN_W) * k
        const wght = MIN_WGHT + (MAX_WGHT - MIN_WGHT) * k
        l.style.fontVariationSettings = `'wdth' ${wdth.toFixed(1)}, 'wght' ${wght.toFixed(0)}`
      })
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      mouse = { x: e.clientX, y: e.clientY }
    }
    const onLeave = () => {
      mouse = null
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <h1 className="hero__name" ref={root} aria-label={lines.join(' ')}>
      {lines.map((line, li) => (
        <span className="hero__line" key={line} aria-hidden="true">
          {line.split('').map((ch, i) => (
            <span className="hero__mask" key={`${ch}-${i}`}>
              <span
                data-l
                className="hero__letter"
                style={{ animationDelay: `${0.9 + li * 0.18 + i * 0.045}s` }}
              >
                {ch}
              </span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  )
}
