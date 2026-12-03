import { motion } from 'motion/react'
import { offPolicy } from '../../data/timeline'
import './Beyond.css'

// "Off-policy": what happens outside the curriculum. Cards sit on a
// hand-drawn looping scribble that draws itself when scrolled into view.
export default function Beyond() {
  return (
    <section className="beyond" id="beyond" aria-labelledby="beyond-title">
      <div className="wrap beyond__inner">
        <div className="beyond__intro">
          <p className="mono beyond__label">
            <span>04.5</span> off-policy
          </p>
          <h2 id="beyond-title" className="beyond__title">
            Outside the <em className="serif-i">notebook</em>
          </h2>
          <svg className="beyond__scribble" viewBox="0 0 400 120" aria-hidden="true">
            <motion.path
              d="M5 90 C60 10 90 110 140 60 S 200 -10 230 60 S 300 120 330 50 S 380 20 395 40"
              fill="none"
              stroke="#ff3d00"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 2, ease: 'easeInOut' }}
            />
          </svg>
        </div>

        <div className="beyond__cards">
          {offPolicy.map((o, i) => (
            <motion.article
              key={o.title}
              className="beyond__card"
              initial={{ opacity: 0, y: 50, rotate: i ? 3 : -3 }}
              whileInView={{ opacity: 1, y: 0, rotate: i ? 1.2 : -1.2 }}
              whileHover={{ rotate: 0, y: -6 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ type: 'spring', stiffness: 120, damping: 16 }}
            >
              <span className="beyond__tape" aria-hidden="true" />
              <h3>{o.title}</h3>
              <p>{o.body}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  )
}
