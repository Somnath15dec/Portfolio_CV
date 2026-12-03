import { motion } from 'motion/react'
import './SectionHead.css'

// Numbered section header: "02 / Experiments" + big split-line title.
export default function SectionHead({ index, label, title, aside }) {
  const words = title.split(' ')
  return (
    <header className="shead">
      <div className="shead__meta mono">
        <span className="shead__idx">{index}</span>
        <span className="shead__rule" />
        <span>{label}</span>
      </div>
      <motion.h2
        className="shead__title"
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: '-10% 0px' }}
      >
        {words.map((w, i) => (
          <span className="shead__mask" key={`${w}-${i}`}>
            <motion.span
              className="shead__word"
              variants={{ hidden: { y: '110%' }, show: { y: '0%' } }}
              transition={{ duration: 0.9, delay: i * 0.06, ease: [0.22, 1, 0.36, 1] }}
            >
              {w.startsWith('*') ? <em className="serif-i">{w.slice(1)}</em> : w}
            </motion.span>
          </span>
        ))}
      </motion.h2>
      {aside && <p className="shead__aside">{aside}</p>}
    </header>
  )
}
