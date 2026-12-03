import { motion } from 'motion/react'
import { featured, sketches } from '../../data/projects'
import DroneDetector from '../../graphics/DroneDetector'
import ShelfDial from '../../graphics/ShelfDial'
import WaveLab from '../../graphics/WaveLab'
import SectionHead from '../SectionHead'
import './Work.css'

const VISUALS = { wavelab: WaveLab, spectrogram: DroneDetector, shelf: ShelfDial }

function Experiment({ p, flip }) {
  const Visual = VISUALS[p.visual]
  return (
    <article className={`exp ${flip ? 'exp--flip' : ''}`} id={`exp-${p.id}`}>
      <motion.div
        className="exp__text"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="exp__meta mono">
          <span className="exp__idx">{p.index}</span>
          <span>{p.kicker}</span>
          {p.date && <span className="exp__date">{p.date}</span>}
        </div>
        <h3 className="exp__title">
          {p.title}
          {p.titleFx === 'eq' && (
            <span className="exp__eq" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <i />
            </span>
          )}
        </h3>
        <p className="exp__summary">{p.summary}</p>
        <ol className="exp__points">
          {p.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ol>
        <ul className="exp__stack mono">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <div className="exp__links">
          {p.repo && (
            <a className="btn" href={p.repo} target="_blank" rel="noreferrer">
              View source <span aria-hidden="true">↗</span>
            </a>
          )}
          {p.demo && (
            <a className="btn" href={p.demo} target="_blank" rel="noreferrer">
              Try the prototype <span aria-hidden="true">↗</span>
            </a>
          )}
        </div>
        {p.demoNote && <p className="exp__note mono">{p.demoNote}</p>}
      </motion.div>

      <motion.div
        className="exp__visual"
        initial={{ opacity: 0, y: 60, rotate: flip ? -1.5 : 1.5 }}
        whileInView={{ opacity: 1, y: 0, rotate: 0 }}
        viewport={{ once: true, margin: '-12% 0px' }}
        transition={{ duration: 1.1, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
      >
        <span className="exp__shadow" aria-hidden="true" />
        <Visual />
      </motion.div>
    </article>
  )
}

export default function Work() {
  return (
    <section className="section work" id="work">
      <div className="wrap">
        <SectionHead
          index="02"
          label="Experiments"
          title="Things I *trained, built & shipped"
          aside="Three headline experiments, all running live below. Poke them. Everything else is in the lab notebook further down."
        />

        <div className="work__list">
          {featured.map((p, i) => (
            <Experiment key={p.id} p={p} flip={i % 2 === 1} />
          ))}
        </div>

        <div className="sketch" id="lab">
          <div className="sketch__head mono">
            <span>Lab notebook · smaller builds</span>
            <span>{String(sketches.length).padStart(2, '0')} entries</span>
          </div>
          <ul className="sketch__list">
            {sketches.map((s, i) => (
              <motion.li
                key={s.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.07 }}
              >
                <a className="sketch__row" href={s.repo} target="_blank" rel="noreferrer">
                  <span className="sketch__n mono">{String(i + 1).padStart(2, '0')}</span>
                  <span className="sketch__title">{s.title}</span>
                  <span className="sketch__note">{s.note}</span>
                  <span className="sketch__tag mono">{s.tag}</span>
                  <span className="sketch__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </motion.li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
