import { useEffect, useRef, useState } from 'react'
import './WaveLab.css'

const W = 520
const H = 280
const PAD = 28
const X_MAX = Math.PI * 4
const PROMPTS = [
  'explain how frequency changes a wave',
  'why does sin′(x) equal cos(x)?',
  'show me amplitude, visually',
]

const sx = (x) => PAD + (x / X_MAX) * (W - PAD * 2)
const sy = (y) => H / 2 - y * (H / 2 - PAD) * 0.62

function buildPaths(A, f, phase) {
  const N = 180
  let line = ''
  for (let i = 0; i <= N; i += 1) {
    const x = (i / N) * X_MAX
    const y = A * Math.sin(f * x + phase)
    line += `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`
  }
  const area = `${line}L${sx(X_MAX)},${sy(0)}L${sx(0)},${sy(0)}Z`
  return { line, area }
}

function useTyped(texts, speed = 45, hold = 2600) {
  const [out, setOut] = useState('')
  useEffect(() => {
    let i = 0
    let c = 0
    let timer = 0
    const step = () => {
      const t = texts[i]
      c += 1
      setOut(t.slice(0, c))
      if (c < t.length) timer = setTimeout(step, speed)
      else
        timer = setTimeout(() => {
          i = (i + 1) % texts.length
          c = 0
          step()
        }, hold)
    }
    step()
    return () => clearTimeout(timer)
  }, [texts, speed, hold])
  return out
}

// Manimax-flavoured interactive: drag the sliders, the scene re-renders live.
export default function WaveLab() {
  const [A, setA] = useState(1)
  const [f, setF] = useState(1.5)
  const params = useRef({ A, f })
  useEffect(() => {
    params.current = { A, f }
  }, [A, f])
  const line = useRef(null)
  const area = useRef(null)
  const dot = useRef(null)
  const tan = useRef(null)
  const phaseLabel = useRef(null)
  const prompt = useTyped(PROMPTS)

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const t0 = performance.now()
    const loop = (now) => {
      const phase = reduce ? 0 : ((now - t0) / 1000) * 1.1
      const { A: a, f: fr } = params.current
      const p = buildPaths(a, fr, phase)
      line.current?.setAttribute('d', p.line)
      area.current?.setAttribute('d', p.area)

      // tangent-line probe sweeping along x
      const x = ((((now - t0) / 1000) * 0.9) % X_MAX + X_MAX) % X_MAX
      const y = a * Math.sin(fr * x + phase)
      const slope = a * fr * Math.cos(fr * x + phase)
      const dx = 0.9
      dot.current?.setAttribute('cx', sx(x))
      dot.current?.setAttribute('cy', sy(y))
      tan.current?.setAttribute('x1', sx(x - dx))
      tan.current?.setAttribute('y1', sy(y - slope * dx))
      tan.current?.setAttribute('x2', sx(x + dx))
      tan.current?.setAttribute('y2', sy(y + slope * dx))
      if (phaseLabel.current) phaseLabel.current.textContent = `φ = ${(phase % (2 * Math.PI)).toFixed(2)}`
      if (!reduce) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div className="wlab">
      <div className="wlab__bar mono">
        <span className="wlab__dots">
          <i />
          <i />
          <i />
        </span>
        <span className="wlab__prompt">
          &gt; {prompt}
          <span className="wlab__caret" />
        </span>
      </div>

      <svg className="wlab__plot" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Animated sine wave plot">
        <defs>
          <pattern id="wl-grid" width="26" height="26" patternUnits="userSpaceOnUse">
            <path d="M26 0H0V26" fill="none" stroke="#1f2bff" strokeOpacity="0.08" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#wl-grid)" />
        <line x1={PAD} x2={W - PAD} y1={H / 2} y2={H / 2} stroke="#0b0b0c" strokeOpacity="0.5" />
        <line x1={PAD} x2={PAD} y1={PAD / 2} y2={H - PAD / 2} stroke="#0b0b0c" strokeOpacity="0.5" />
        {[1, 2, 3, 4].map((k) => (
          <text key={k} x={sx(k * Math.PI)} y={H / 2 + 16} className="wlab__tick" textAnchor="middle">
            {k === 1 ? 'π' : `${k}π`}
          </text>
        ))}
        <path ref={area} fill="#1f2bff" fillOpacity="0.07" />
        <path ref={line} fill="none" stroke="#1f2bff" strokeWidth="2.6" strokeLinecap="round" />
        <line ref={tan} stroke="#ff3d00" strokeWidth="2" />
        <circle ref={dot} r="5" fill="#fff" stroke="#ff3d00" strokeWidth="2.5" />
        <text x={W - PAD} y={PAD} textAnchor="end" className="wlab__eq">
          y = {A.toFixed(2)} · sin({f.toFixed(1)}x + φ)
        </text>
        <text ref={phaseLabel} x={W - PAD} y={PAD + 18} textAnchor="end" className="wlab__tick" />
      </svg>

      <div className="wlab__controls">
        <label className="wlab__ctl">
          <span className="mono">amplitude A</span>
          <input type="range" min="0.2" max="1.5" step="0.01" value={A} onChange={(e) => setA(+e.target.value)} />
          <output className="mono">{A.toFixed(2)}</output>
        </label>
        <label className="wlab__ctl">
          <span className="mono">frequency f</span>
          <input type="range" min="0.5" max="4" step="0.1" value={f} onChange={(e) => setF(+e.target.value)} />
          <output className="mono">{f.toFixed(1)}</output>
        </label>
      </div>
      <p className="wlab__hint mono">↑ drag the parameters: this is the Manimax idea in miniature</p>
    </div>
  )
}
