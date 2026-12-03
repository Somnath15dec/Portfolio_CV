import { motion } from 'motion/react'
import { bio, profile, stats } from '../../data/profile'
import SectionHead from '../SectionHead'
import Counter from './Counter'
import Portrait from './Portrait'
import './About.css'

export default function About() {
  return (
    <section className="section about" id="about">
      <div className="wrap">
        <SectionHead index="01" label="Readme.md" title="Signal *over noise" />

        <div className="about__grid">
          <Portrait />

          <div className="about__copy">
            {bio.map((p, i) => (
              <motion.p
                key={i}
                className={i === 0 ? 'about__lead' : undefined}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-10% 0px' }}
                transition={{ duration: 0.8, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              >
                {p}
              </motion.p>
            ))}

            <dl className="about__facts mono">
              <div>
                <dt>based</dt>
                <dd>{profile.location}</dd>
              </div>
              <div>
                <dt>studying</dt>
                <dd>{profile.school}</dd>
              </div>
              <div>
                <dt>currently</dt>
                <dd>Generative AI · LLM tooling · edge audio</dd>
              </div>
            </dl>
          </div>
        </div>

        <ul className="about__stats">
          {stats.map((s, i) => (
            <motion.li
              key={s.label}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="about__num">
                <Counter value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </span>
              <span className="about__label mono">{s.label}</span>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  )
}
