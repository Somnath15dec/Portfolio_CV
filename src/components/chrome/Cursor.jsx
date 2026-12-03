import { useEffect, useRef } from 'react'
import './Cursor.css'

// Plot-style cursor: full-viewport crosshair + live (x, y) readout.
// Only mounts behaviour on fine pointers; touch devices keep the native one.
export default function Cursor() {
  const root = useRef(null)

  useEffect(() => {
    const el = root.current
    if (!el) return undefined
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return undefined

    document.documentElement.classList.add('has-cursor')
    const pos = { x: -100, y: -100 }
    const lag = { x: -100, y: -100 }
    const hx = el.querySelector('.cur__h')
    const vy = el.querySelector('.cur__v')
    const dot = el.querySelector('.cur__dot')
    const ring = el.querySelector('.cur__ring')
    const label = el.querySelector('.cur__label')
    let raf = 0

    const onMove = (e) => {
      pos.x = e.clientX
      pos.y = e.clientY
      el.classList.add('is-on')
      const hot = e.target.closest?.('a, button, input, [data-hot]')
      el.classList.toggle('is-hot', Boolean(hot))
    }
    const onDown = () => el.classList.add('is-down')
    const onUp = () => el.classList.remove('is-down')
    const onLeave = () => el.classList.remove('is-on')

    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.18
      lag.y += (pos.y - lag.y) * 0.18
      hx.style.transform = `translate3d(0, ${pos.y}px, 0)`
      vy.style.transform = `translate3d(${pos.x}px, 0, 0)`
      dot.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`
      ring.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0)`
      label.style.transform = `translate3d(${pos.x + 14}px, ${pos.y + 14}px, 0)`
      label.textContent = `x ${String(Math.round(pos.x)).padStart(4, '0')}  y ${String(
        Math.round(pos.y + window.scrollY),
      ).padStart(5, '0')}`
      raf = requestAnimationFrame(loop)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('pointerup', onUp)
    document.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <div className="cur" ref={root} aria-hidden="true">
      <span className="cur__h" />
      <span className="cur__v" />
      <span className="cur__ring" />
      <span className="cur__dot" />
      <span className="cur__label" />
    </div>
  )
}
