import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import { profile } from '../../data/profile'
import { scrollToId } from '../../hooks/useSmoothScroll'
import ManimShapes from './ManimShapes'
import StretchName from './StretchName'
import AskBot from './AskBot'
import './Hero.css'

const VERBS = [
  ['listen', 'to drones in the noise'],
  ['explain', 'maths in moving pictures'],
  ['see', 'through a camera lens'],
  ['ship', 'before the hackathon ends'],
]

function useRotating(length, ms) {
  const [i, setI] = useState(0)
  useEffect(() => {
    const id = setInterval(() => setI((v) => (v + 1) % length), ms)
    return () => clearInterval(id)
  }, [length, ms])
  return i
}

const rise = (delay) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] },
})

export default function Hero() {
  const v = useRotating(VERBS.length, 2600)

  return (
    <section className="hero" id="top">
      <div className="grid-bg" />
      <ManimShapes />

      <div className="wrap hero__inner">
        <motion.div className="hero__top" {...rise(0.7)}>
          <span className="pill mono">
            <span className="dot" /> Open to ML internships · 2026–27
          </span>
          <span className="mono hero__coords">{profile.school}</span>
        </motion.div>

        <div className="hero__stage">
          <StretchName lines={[profile.firstName, profile.lastName]} />
          <motion.div
            className="hero__fourier"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.2, delay: 1.1 }}
          >
            <AskBot />
            <span className="hero__figcap mono">fig. 1: ask me anything</span>
          </motion.div>
        </div>

        <div className="hero__bottom">
          <motion.p className="hero__lede" {...rise(1.4)}>
            AI &amp; machine learning student building models that{' '}
            <span className="hero__rot">
              <AnimatePresence initial={false}>
                <motion.span
                  key={v}
                  className="hero__verb"
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: '0%', opacity: 1 }}
                  exit={{ y: '-100%', opacity: 0 }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                >
                  <b>{VERBS[v][0]}</b> <span className="serif-i">{VERBS[v][1]}</span>
                </motion.span>
              </AnimatePresence>
            </span>
          </motion.p>

          <motion.div className="hero__cta" {...rise(1.55)}>
            <button className="btn btn--solid" onClick={() => scrollToId('work')}>
              See experiments <span aria-hidden="true">↓</span>
            </button>
            <a className="btn" href={profile.resume} target="_blank" rel="noreferrer">
              Résumé.pdf <span aria-hidden="true">↗</span>
            </a>
          </motion.div>

          <motion.button
            className="hero__scroll mono"
            onClick={() => scrollToId('about')}
            {...rise(1.7)}
          >
            <span className="hero__scroll-line" />
            scroll
          </motion.button>
        </div>
      </div>
    </section>
  )
}
