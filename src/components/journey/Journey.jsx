import { motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useRef } from 'react'
import { epochs, kindLabel } from '../../data/timeline'
import SectionHead from '../SectionHead'
import { VIEW, lossPath, xAt, yAt } from './lossCurve'
import './Journey.css'

const losses = epochs.map((e) => e.loss)
const TRAIN = lossPath(losses, { jitter: 1 })
const VAL = lossPath(losses, { offset: 0.12, jitter: 0.6, seed: 91 })

function Marker({ i, progress }) {
  const n = epochs.length
  const at = i / (n - 1)
  const on = useTransform(progress, [at - 0.02, at + 0.02], [0, 1])
  const x = xAt(i, n)
  const y = yAt(epochs[i].loss)
  const build = epochs[i].kind === 'build'
  return (
    <motion.g style={{ opacity: on }}>
      <line x1={x} x2={x} y1={y} y2={VIEW.bottom} stroke="#0b0b0c" strokeOpacity="0.15" strokeDasharray="3 4" />
      <motion.circle
        cx={x}
        cy={y}
        r={build ? 9 : 6}
        fill={build ? '#ff3d00' : '#fff'}
        stroke="#0b0b0c"
        strokeWidth="2"
        style={{ scale: on, transformBox: 'fill-box', transformOrigin: 'center' }}
      />
      <text x={x} y={y - 18} textAnchor="middle" className="jr__num">
        {String(i + 1).padStart(2, '0')}
      </text>
    </motion.g>
  )
}

export default function Journey() {
  const target = useRef(null)
  const { scrollYProgress } = useScroll({ target, offset: ['start 0.85', 'end 0.45'] })
  const progress = useSpring(scrollYProgress, { stiffness: 80, damping: 24 })
  const epochLabel = useTransform(progress, (p) => `epoch ${String(Math.round(p * (epochs.length - 1)) + 1).padStart(2, '0')}/${epochs.length}`)

  return (
    <section className="section journey" id="journey">
      <div className="wrap">
        <SectionHead
          index="04"
          label="training_log.csv"
          title="Loss going *down since 2022"
          aside="School, university, certifications and builds, plotted as a training run. Every epoch the loss drops a little."
        />

        <div className="jr__chart" ref={target}>
          <div className="jr__legend mono">
            <span>
              <i className="jr__sw jr__sw--train" /> train_loss
            </span>
            <span>
              <i className="jr__sw jr__sw--val" /> val_loss
            </span>
            <motion.span className="jr__epoch">{epochLabel}</motion.span>
          </div>

          <svg viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} className="jr__svg" role="img" aria-label="Training loss curve of milestones">
            {[0.25, 0.5, 0.75].map((g) => (
              <line key={g} x1={VIEW.left} x2={VIEW.right} y1={yAt(g)} y2={yAt(g)} stroke="#e7e7ea" />
            ))}
            <line x1={VIEW.left} x2={VIEW.right} y1={VIEW.bottom} y2={VIEW.bottom} stroke="#0b0b0c" strokeWidth="1.5" />
            <line x1={VIEW.left} x2={VIEW.left} y1={VIEW.top - 10} y2={VIEW.bottom} stroke="#0b0b0c" strokeWidth="1.5" />
            <text x={VIEW.left - 12} y={yAt(1) + 4} textAnchor="end" className="jr__tick">
              1.0
            </text>
            <text x={VIEW.left - 12} y={VIEW.bottom} textAnchor="end" className="jr__tick">
              0
            </text>
            <text x={VIEW.right} y={VIEW.bottom + 26} textAnchor="end" className="jr__tick">
              time →
            </text>

            <motion.path d={VAL} fill="none" stroke="#1f2bff" strokeWidth="1.5" strokeDasharray="5 5" style={{ pathLength: progress, opacity: 0.6 }} />
            <motion.path d={TRAIN} fill="none" stroke="#0b0b0c" strokeWidth="2.4" strokeLinejoin="round" style={{ pathLength: progress }} />

            {epochs.map((e, i) => (
              <Marker key={e.title} i={i} progress={progress} />
            ))}
          </svg>
        </div>

        <ol className="jr__cards">
          {epochs.map((e, i) => (
            <motion.li
              key={e.title}
              className={`jr__card jr__card--${e.kind}`}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-5% 0px' }}
              transition={{ duration: 0.7, delay: (i % 3) * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              <div className="jr__card-top mono">
                <span className="jr__card-n">{String(i + 1).padStart(2, '0')}</span>
                <span>{kindLabel[e.kind]}</span>
                <span className="jr__card-when">{e.when}</span>
              </div>
              <h3>{e.title}</h3>
              <p>{e.where}</p>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  )
}
