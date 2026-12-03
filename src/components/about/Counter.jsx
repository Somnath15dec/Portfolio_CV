import { animate, useInView } from 'motion/react'
import { useEffect, useRef } from 'react'

// Counts from 0 to `value` once when scrolled into view.
export default function Counter({ value, decimals = 0, suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-15% 0px' })

  useEffect(() => {
    const el = ref.current
    if (!el || !inView) return undefined
    const fmt = (v) =>
      v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) + suffix
    const controls = animate(0, value, {
      duration: 2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        el.textContent = fmt(v)
      },
    })
    return () => controls.stop()
  }, [inView, value, decimals, suffix])

  return (
    <span ref={ref}>
      {(0).toFixed(decimals)}
      {suffix}
    </span>
  )
}
