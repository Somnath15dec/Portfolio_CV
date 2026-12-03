import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile, sections as SECTIONS } from '../../data/profile'
import { scrollToId } from '../../hooks/useSmoothScroll'
import './Nav.css'

function useClock(tz) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])
  return now.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit' })
}

export default function Nav() {
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const { scrollY, scrollYProgress } = useScroll()
  const time = useClock(profile.timezone)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > 240 && y > prev && !open)
  })

  const go = (id) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <>
      <motion.header
        className="nav"
        animate={{ y: hidden ? '-110%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="wrap nav__inner">
          <button className="nav__logo" onClick={() => go('top')} aria-label="Back to top">
            <svg viewBox="0 0 40 24" width="40" height="24" aria-hidden="true">
              <path d="M2 14 Q8 0 14 12 T26 12 T38 10" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
            </svg>
            <span>{profile.initials}</span>
          </button>

          <nav className="nav__links" aria-label="Sections">
            {SECTIONS.map((s, i) => (
              <button key={s.id} className="nav__link mono" onClick={() => go(s.id)}>
                <span className="nav__num">0{i + 1}</span>
                <span className="nav__txt" data-text={s.label}>
                  {s.label}
                </span>
              </button>
            ))}
          </nav>

          <div className="nav__right mono">
            <span className="nav__clock">IST {time}</span>
            <button className="nav__menu" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
        <motion.span className="nav__progress" style={{ scaleX: scrollYProgress }} />
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="sheet"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            {SECTIONS.map((s, i) => (
              <motion.button
                key={s.id}
                className="sheet__link"
                onClick={() => go(s.id)}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.25 + i * 0.06 }}
              >
                <span className="mono">0{i + 1}</span>
                {s.label}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
