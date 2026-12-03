import { useEffect, useRef, useState } from 'react'
import { useCanvas } from '../hooks/useCanvas'
import { LUT, column } from './spectro'
import './DroneDetector.css'

const BINS = 72
const COL_PX = 3
const AUTO_PERIOD = 5 // seconds between automatic drone fly-bys

// Live synthetic spectrogram + a classifier readout that mimics the
// Random Forest from the Acoustic Drone Detection project.
export default function DroneDetector() {
  const sim = useRef({ drone: 0, target: 0, manual: null, p: 0.03 })
  const [view, setView] = useState({ p: 0.03, drone: false })

  const ref = useCanvas({
    setup: (ctx, { w, h }) => {
      const cols = Math.ceil(w / COL_PX)
      const binH = h / BINS
      for (let c = 0; c < cols; c += 1) {
        const t = (c - cols) / 60
        paint(ctx, column(BINS, t, c > cols * 0.55 && c < cols * 0.85 ? 1 : 0), c * COL_PX, binH)
      }
      return null
    },
    draw: (ctx, { w, h, dpr, time, reduce }) => {
      const s = sim.current
      const auto = Math.floor((time + AUTO_PERIOD * 0.6) / AUTO_PERIOD) % 2 === 1
      s.target = s.manual !== null ? s.manual : auto ? 1 : 0
      s.drone += (s.target - s.drone) * 0.04

      const colPx = Math.round(COL_PX * dpr)
      const binH = h / BINS

      if (reduce) {
        for (let x = 0; x < w; x += COL_PX) {
          const c = column(BINS, x / 40, x > w * 0.45 ? 1 : 0)
          paint(ctx, c, x, binH)
        }
        return
      }

      // scroll existing pixels left by one column
      ctx.save()
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.globalCompositeOperation = 'copy'
      ctx.drawImage(ctx.canvas, -colPx, 0)
      ctx.restore()

      paint(ctx, column(BINS, time, s.drone), w - COL_PX, binH)
    },
  })

  // Classifier probability eases toward ~0.973 while a drone is present.
  useEffect(() => {
    const id = setInterval(() => {
      const s = sim.current
      const goal = s.drone > 0.5 ? 0.973 : 0.03
      s.p += (goal - s.p) * 0.25 + (Math.random() - 0.5) * 0.012
      s.p = Math.min(0.999, Math.max(0.001, s.p))
      setView({ p: s.p, drone: s.p > 0.5 })
    }, 140)
    return () => clearInterval(id)
  }, [])

  const toggle = () => {
    const s = sim.current
    s.manual = s.target ? 0 : 1
  }

  const pct = (view.p * 100).toFixed(1)

  return (
    <div className={`drone ${view.drone ? 'is-drone' : ''}`}>
      <div className="drone__head mono">
        <span>
          <span className="drone__rec" /> mic_array[0..3] · 44.1 kHz
        </span>
        <span>STFT · n_fft 2048</span>
      </div>

      <div className="drone__plot">
        <canvas ref={ref} className="drone__canvas" aria-label="Live spectrogram" role="img" />
        <div className="drone__axis mono" aria-hidden="true">
          <span>8k</span>
          <span>4k</span>
          <span>1k</span>
          <span>0 Hz</span>
        </div>
        <span className="drone__tag mono">{view.drone ? `DRONE ${view.p.toFixed(3)}` : 'AMBIENT'}</span>
      </div>

      <div className="drone__foot">
        <div className="drone__meter">
          <div className="drone__meter-row mono">
            <span>P(drone)</span>
            <b>{pct}%</b>
          </div>
          <div className="drone__track">
            <span style={{ transform: `scaleX(${view.p})` }} />
            <i style={{ left: '50%' }} />
          </div>
          <div className="drone__meter-row mono drone__legend">
            <span>RandomForest(n_estimators=200)</span>
            <span>threshold 0.5</span>
          </div>
        </div>
        <button className="drone__btn mono" onClick={toggle} data-hot>
          {view.drone ? 'Land drone' : 'Fly drone'} ↯
        </button>
      </div>
    </div>
  )
}

function paint(ctx, energies, x, binH) {
  for (let i = 0; i < energies.length; i += 1) {
    ctx.fillStyle = LUT[Math.min(255, Math.floor(energies[i] * 255))]
    // bin 0 = bottom of the plot
    ctx.fillRect(x, (energies.length - 1 - i) * binH, COL_PX, Math.ceil(binH) + 0.5)
  }
}
