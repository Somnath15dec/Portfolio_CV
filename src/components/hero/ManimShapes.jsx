import { motion, useMotionValue, useSpring, useTransform } from 'motion/react'
import { useEffect } from 'react'

// Manim-style primitives floating around the hero: a circle that
// Transforms into a square, a spinning triangle, and math glyphs,
// each with its own parallax depth.
const SQUARE = 'M-40,-40 L40,-40 L40,40 L-40,40 Z'
const CIRCLE =
  'M0,-40 C22,-40 40,-22 40,0 C40,22 22,40 0,40 C-22,40 -40,22 -40,0 C-40,-22 -22,-40 0,-40 Z'
const SQUARE_C =
  'M0,-40 C40,-40 40,-40 40,0 C40,40 40,40 0,40 C-40,40 -40,40 -40,0 C-40,-40 -40,-40 0,-40 Z'

function Float({ depth, style, children, mx, my }) {
  const x = useTransform(mx, (v) => v * depth)
  const y = useTransform(my, (v) => v * depth)
  return (
    <motion.div className="hshape" style={{ ...style, x, y }}>
      {children}
    </motion.div>
  )
}

export default function ManimShapes() {
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const mx = useSpring(rawX, { stiffness: 60, damping: 18 })
  const my = useSpring(rawY, { stiffness: 60, damping: 18 })

  useEffect(() => {
    const onMove = (e) => {
      rawX.set(e.clientX / window.innerWidth - 0.5)
      rawY.set(e.clientY / window.innerHeight - 0.5)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [rawX, rawY])

  return (
    <div className="hshapes" aria-hidden="true">
      <Float depth={-40} mx={mx} my={my} style={{ top: '16%', left: '6%' }}>
        <svg width="96" height="96" viewBox="-48 -48 96 96">
          <motion.path
            d={CIRCLE}
            initial={{ d: CIRCLE }}
            fill="none"
            stroke="#1f2bff"
            strokeWidth="2"
            animate={{ d: [CIRCLE, SQUARE_C, CIRCLE], rotate: [0, 90, 180] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </svg>
        <span className="hshape__cap mono">Transform(Circle, Square)</span>
      </Float>

      <Float depth={55} mx={mx} my={my} style={{ bottom: '22%', left: '44%' }}>
        <motion.svg
          width="64"
          height="64"
          viewBox="-34 -34 68 68"
          animate={{ rotate: 360 }}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        >
          <path d="M0,-28 L26,18 L-26,18 Z" fill="#ff3d00" fillOpacity="0.12" stroke="#ff3d00" strokeWidth="2" />
        </motion.svg>
      </Float>

      <Float depth={30} mx={mx} my={my} style={{ top: '9%', right: '34%' }}>
        <svg width="84" height="84" viewBox="-42 -42 84 84">
          <motion.path
            d={SQUARE}
            fill="none"
            stroke="#0b0b0c"
            strokeWidth="1.5"
            strokeDasharray="4 5"
            animate={{ rotate: [0, 45, 0], scale: [1, 0.8, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          />
          <circle r="3" fill="#0b0b0c" />
        </svg>
      </Float>

      <Float depth={-70} mx={mx} my={my} style={{ top: '48%', left: '2%' }}>
        <span className="hglyph serif-i">∇</span>
      </Float>
      <Float depth={80} mx={mx} my={my} style={{ top: '22%', right: '4%' }}>
        <span className="hglyph serif-i">∑</span>
      </Float>
      <Float depth={-25} mx={mx} my={my} style={{ bottom: '12%', right: '10%' }}>
        <span className="hglyph hglyph--sm serif-i">∂L/∂w</span>
      </Float>
    </div>
  )
}
