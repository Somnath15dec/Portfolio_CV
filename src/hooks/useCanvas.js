import { useEffect, useRef } from 'react'

/**
 * Runs `draw(ctx, frame)` on a DPR-aware canvas every animation frame,
 * but only while the canvas is on screen. `setup(ctx, size)` is called
 * whenever the canvas is (re)sized and may return per-size state.
 */
export function useCanvas({ draw, setup, deps = [] }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return undefined
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let size = { w: 0, h: 0, dpr: 1 }
    let state = null
    let visible = false
    let raf = 0
    let tick = 0
    const start = performance.now()

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      size = { w: rect.width, h: rect.height, dpr }
      canvas.width = Math.max(1, Math.round(rect.width * dpr))
      canvas.height = Math.max(1, Math.round(rect.height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      state = setup ? setup(ctx, size) : null
      if (!visible || reduce) render()
    }

    const render = () => {
      draw(ctx, { ...size, state, tick, time: (performance.now() - start) / 1000, reduce })
      tick += 1
    }

    const loop = () => {
      render()
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    }

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      cancelAnimationFrame(raf)
      if (visible && !reduce) raf = requestAnimationFrame(loop)
    })
    io.observe(canvas)

    resize()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)

  return ref
}
