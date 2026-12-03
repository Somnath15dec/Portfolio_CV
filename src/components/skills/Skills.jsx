import { AnimatePresence, LayoutGroup, motion, useInView } from 'motion/react'
import { useMemo, useRef, useState } from 'react'
import { skillGroups, skills } from '../../data/skills'
import SectionHead from '../SectionHead'
import './Skills.css'

const ALL = 'all'

export default function Skills() {
  const [group, setGroup] = useState(ALL)
  const chart = useRef(null)
  const inView = useInView(chart, { once: true, margin: '-15% 0px' })

  const rows = useMemo(() => {
    const list = group === ALL ? skills : skills.filter((s) => s.group === group)
    return [...list].sort((a, b) => b.weight - a.weight).slice(0, group === ALL ? 14 : undefined)
  }, [group])

  const tabs = [{ id: ALL, label: 'Top 14' }, ...skillGroups]

  return (
    <section className="section skills" id="skills">
      <div className="grid-bg" />
      <div className="wrap">
        <SectionHead
          index="03"
          label="model.feature_importances_"
          title="What the *model weighs"
          aside="If a Random Forest had to predict “can Somnath build it?”, these are the features it would lean on. Self-assessed, honestly."
        />

        <div className="fi">
          <div className="fi__tabs mono" role="tablist">
            <LayoutGroup>
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={group === t.id}
                  className={`fi__tab ${group === t.id ? 'is-on' : ''}`}
                  onClick={() => setGroup(t.id)}
                >
                  {group === t.id && <motion.span layoutId="fi-pill" className="fi__pill" />}
                  <span className="fi__tab-txt">{t.label}</span>
                </button>
              ))}
            </LayoutGroup>
          </div>

          <div className="fi__chart" ref={chart}>
            <div className="fi__axis mono" aria-hidden="true">
              {[0, 0.25, 0.5, 0.75, 1].map((v) => (
                <span key={v} style={{ left: `${v * 100}%` }}>
                  {v.toFixed(2)}
                </span>
              ))}
            </div>
            <ul className="fi__rows">
              <AnimatePresence mode="popLayout" initial={false}>
                {rows.map((s, i) => (
                  <motion.li
                    layout
                    key={s.name}
                    className="fi__row"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                    transition={{ duration: 0.45, delay: i * 0.025, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <span className="fi__name">{s.name}</span>
                    <span className="fi__bar-wrap">
                      <motion.span
                        className={`fi__bar fi__bar--${s.group}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: inView ? s.weight : 0 }}
                        transition={{ duration: 1, delay: 0.1 + i * 0.04, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </span>
                    <span className="fi__val mono">{s.weight.toFixed(2)}</span>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>

          <ul className="fi__legend mono">
            {skillGroups.map((g) => (
              <li key={g.id}>
                <i className={`fi__sw fi__bar--${g.id}`} />
                {g.label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
