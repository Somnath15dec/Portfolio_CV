import { motion, useScroll, useTransform, useVelocity, useSpring } from 'motion/react'
import { marqueeWords } from '../../data/skills'
import './Marquee.css'

// Two counter-scrolling bands, tilted, whose skew reacts to scroll speed.
export default function Marquee() {
  const { scrollY } = useScroll()
  const velocity = useSpring(useVelocity(scrollY), { stiffness: 120, damping: 30 })
  const skew = useTransform(velocity, [-2000, 2000], [-6, 6], { clamp: true })

  const row = [...marqueeWords, ...marqueeWords]

  return (
    <div className="marq" aria-hidden="true">
      <motion.div className="marq__band marq__band--ink" style={{ skewY: skew }}>
        <div className="marq__track">
          {row.map((w, i) => (
            <span key={`a${i}`} className="marq__item">
              {w}
              <svg viewBox="0 0 40 20" className="marq__wave">
                <path d="M0 10 Q5 0 10 10 T20 10 T30 10 T40 10" />
              </svg>
            </span>
          ))}
        </div>
      </motion.div>
      <motion.div className="marq__band marq__band--line" style={{ skewY: skew }}>
        <div className="marq__track marq__track--rev">
          {row.map((w, i) => (
            <span key={`b${i}`} className="marq__item">
              {w}
              <span className="marq__star">✳</span>
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
