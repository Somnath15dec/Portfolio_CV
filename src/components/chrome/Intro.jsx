import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import './Intro.css'

const STEPS = ['loading weights', 'warming up gpu', 'calibrating microphones', 'rendering scene']

// A short "model boot" preloader. Calls onDone once the curtain lifts.
export default function Intro({ onDone }) {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const DURATION = 1500
    let raf = 0
    const loop = (t) => {
      const k = Math.min(1, (t - start) / DURATION)
      setPct(Math.round((1 - Math.pow(1 - k, 3)) * 100))
      if (k < 1) raf = requestAnimationFrame(loop)
      else setTimeout(onDone, 250)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [onDone])

  const step = STEPS[Math.min(STEPS.length - 1, Math.floor(pct / (100 / STEPS.length)))]

  return (
    <motion.div
      className="intro"
      initial={{ clipPath: 'inset(0 0 0% 0)' }}
      exit={{ clipPath: 'inset(0 0 100% 0)' }}
      transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
    >
      <div className="intro__grid" />
      <div className="intro__row mono">
        <span>somnath.kumar / portfolio</span>
        <span>epoch 1/1</span>
      </div>
      <div className="intro__num">
        {String(pct).padStart(3, '0')}
        <span className="intro__pct">%</span>
      </div>
      <div className="intro__bar">
        <span style={{ transform: `scaleX(${pct / 100})` }} />
      </div>
      <div className="intro__row mono">
        <span>&gt; {step}…</span>
        <span>loss {(1 - pct / 110).toFixed(3)}</span>
      </div>
    </motion.div>
  )
}
