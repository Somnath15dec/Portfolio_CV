import { useEffect } from 'react'
import Lenis from 'lenis'

let instance = null

// Scroll to a section id, via Lenis when active, native otherwise.
export function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  if (instance) instance.scrollTo(el, { offset: 0, duration: 1.4 })
  else el.scrollIntoView({ behavior: 'smooth' })
}

export function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1 })
    instance = lenis
    let frame = 0
    const loop = (t) => {
      lenis.raf(t)
      frame = requestAnimationFrame(loop)
    }
    frame = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(frame)
      lenis.destroy()
      instance = null
    }
  }, [enabled])
}
