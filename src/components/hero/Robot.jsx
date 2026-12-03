import { useEffect, useRef, useState } from 'react'

// A chibi orange robot: oversized round head, glossy visor with big sparkly
// eyes and blushing cheeks, a springy star antenna and stubby limbs.
// Pupils follow the cursor, eyes blink, and the right paw waves hello.
// `mood`: 'idle' | 'thinking' | 'talking'

const EYES = [
  { cx: 120, cy: 118 },
  { cx: 180, cy: 118 },
]

export default function Robot({ mood = 'idle', waveKey = 0 }) {
  const svgRef = useRef(null)
  const [look, setLook] = useState({ x: 0, y: 0 })
  const [blink, setBlink] = useState(false)
  const [waving, setWaving] = useState(false)

  // Pupils follow the pointer.
  useEffect(() => {
    const onMove = (e) => {
      const el = svgRef.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width * 0.5)
      const dy = e.clientY - (r.top + r.height * 0.33)
      const d = Math.hypot(dx, dy) || 1
      const k = Math.min(1, d / 350)
      setLook({ x: (dx / d) * 6 * k, y: (dy / d) * 6 * k })
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  // Blink every 2–5 s, sometimes a double blink.
  useEffect(() => {
    let t
    const schedule = () => {
      t = setTimeout(() => {
        setBlink(true)
        setTimeout(() => setBlink(false), 130)
        if (Math.random() < 0.3) {
          setTimeout(() => setBlink(true), 260)
          setTimeout(() => setBlink(false), 390)
        }
        schedule()
      }, 2000 + Math.random() * 3000)
    }
    schedule()
    return () => clearTimeout(t)
  }, [])

  // Wave on mount, on each new waveKey, and again every ~9 s.
  useEffect(() => {
    let off
    let raf
    const wave = () => {
      setWaving(false)
      clearTimeout(off)
      raf = requestAnimationFrame(() => {
        setWaving(true)
        off = setTimeout(() => setWaving(false), 2600)
      })
    }
    wave()
    const every = setInterval(wave, 9000)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(off)
      clearInterval(every)
    }
  }, [waveKey])

  const px = mood === 'thinking' ? 4 : look.x
  const py = mood === 'thinking' ? -6 : look.y
  const happy = waving && mood === 'idle'

  return (
    <svg
      ref={svgRef}
      className={`robot robot--${mood} ${waving ? 'is-waving' : ''}`}
      viewBox="0 -24 300 374"
      role="img"
      aria-label="Cute orange robot waving hello"
    >
      <defs>
        <linearGradient id="cb-o" x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#ffa25c" />
          <stop offset="0.5" stopColor="#ff6d1f" />
          <stop offset="1" stopColor="#e04800" />
        </linearGradient>
        <radialGradient id="cb-metal" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#74747d" />
          <stop offset="0.6" stopColor="#3a3a41" />
          <stop offset="1" stopColor="#18181b" />
        </radialGradient>
        <linearGradient id="cb-visor" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#2b2b34" />
          <stop offset="1" stopColor="#060608" />
        </linearGradient>
        <radialGradient id="cb-pupil" cx="0.5" cy="0.4" r="0.6">
          <stop offset="0" stopColor="#3b3f7a" />
          <stop offset="1" stopColor="#0b0b14" />
        </radialGradient>
        <filter id="cb-drop" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#000" floodOpacity="0.2" />
        </filter>
      </defs>

      <ellipse className="robot__shadow" cx="150" cy="336" rx="62" ry="8" fill="#0b0b0c" opacity="0.13" />

      <g className="robot__body" filter="url(#cb-drop)">
        {/* stubby legs */}
        <rect x="118" y="268" width="26" height="40" rx="13" fill="url(#cb-o)" />
        <rect x="156" y="268" width="26" height="40" rx="13" fill="url(#cb-o)" />
        <ellipse cx="129" cy="312" rx="20" ry="11" fill="url(#cb-metal)" />
        <ellipse cx="171" cy="312" rx="20" ry="11" fill="url(#cb-metal)" />

        {/* left arm, resting */}
        <g className="robot__arm-l">
          <rect x="84" y="206" width="24" height="52" rx="12" transform="rotate(18 96 210)" fill="url(#cb-o)" />
          <circle cx="82" cy="258" r="13" fill="url(#cb-metal)" />
        </g>

        {/* round little body */}
        <rect x="102" y="186" width="96" height="92" rx="40" fill="url(#cb-o)" />
        <path d="M114 206 q6 -10 22 -12" stroke="#fff" strokeOpacity="0.55" strokeWidth="6" strokeLinecap="round" fill="none" />
        <rect x="126" y="212" width="48" height="38" rx="14" fill="url(#cb-visor)" />

        {/* neck */}
        <rect x="136" y="176" width="28" height="16" rx="6" fill="url(#cb-metal)" />

        {/* head */}
        <g className="robot__head">
          {/* springy antenna */}
          <g className="robot__antenna">
            <path d="M150 34 q-6 -10 0 -18 q6 -8 0 -14" stroke="#3a3a41" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <path
              className="robot__star"
              d="M150 -14 l4.4 9 9.9 1.4 -7.2 7 1.7 9.8 -8.8 -4.6 -8.8 4.6 1.7 -9.8 -7.2 -7 9.9 -1.4z"
              fill="#ffd23f"
              stroke="#e0a800"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          </g>

          {/* ears */}
          <circle cx="44" cy="112" r="17" fill="url(#cb-metal)" />
          <circle cx="44" cy="112" r="7" fill="#ff6d1f" />
          <circle cx="256" cy="112" r="17" fill="url(#cb-metal)" />
          <circle cx="256" cy="112" r="7" fill="#ff6d1f" />

          <rect x="50" y="30" width="200" height="160" rx="74" fill="url(#cb-o)" />
          <path d="M84 56 q30 -20 70 -20" stroke="#fff" strokeOpacity="0.6" strokeWidth="9" strokeLinecap="round" fill="none" />
          <circle cx="226" cy="64" r="4" fill="#fff" opacity="0.5" />

          {/* visor */}
          <rect x="72" y="66" width="156" height="106" rx="50" fill="url(#cb-visor)" />
          <path d="M92 86 q14 -10 34 -10" stroke="#fff" strokeOpacity="0.13" strokeWidth="6" strokeLinecap="round" fill="none" />

          {/* blush */}
          <ellipse className="robot__blush" cx="98" cy="146" rx="13" ry="7" fill="#ff5c93" />
          <ellipse className="robot__blush" cx="202" cy="146" rx="13" ry="7" fill="#ff5c93" />

          {/* eyes */}
          {EYES.map(({ cx, cy }, i) =>
            happy ? (
              // happy ^ ^ eyes while waving
              <path
                key={i}
                d={`M${cx - 14} ${cy + 5} q14 -18 28 0`}
                stroke="#fff"
                strokeWidth="5"
                strokeLinecap="round"
                fill="none"
              />
            ) : (
              <g
                key={i}
                className="robot__eye"
                style={{ transformOrigin: `${cx}px ${cy}px`, transform: `scaleY(${blink ? 0.08 : 1})` }}
              >
                <ellipse cx={cx} cy={cy} rx="17" ry="20" fill="#fff" />
                <g style={{ transform: `translate(${px}px, ${py}px)`, transition: 'transform 0.2s ease-out' }}>
                  <circle cx={cx} cy={cy + 2} r="11" fill="url(#cb-pupil)" />
                  <circle cx={cx + 4} cy={cy - 3} r="4.2" fill="#fff" />
                  <circle cx={cx - 4} cy={cy + 6} r="2" fill="#fff" opacity="0.9" />
                </g>
              </g>
            ),
          )}

          {/* mouth */}
          {mood === 'talking' ? (
            <ellipse className="robot__mouth-o" cx="150" cy="152" rx="7" ry="6" fill="#ff7aa5" />
          ) : (
            <path d="M141 149 q4.5 6 9 0 q4.5 6 9 0" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          )}
        </g>

        {/* right arm, waving: drawn pointing up, pivots at the shoulder */}
        <g className="robot__arm-r">
          <rect x="190" y="154" width="24" height="54" rx="12" fill="url(#cb-o)" />
          <path d="M196 162 v30" stroke="#fff" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
          <circle cx="202" cy="150" r="14" fill="url(#cb-metal)" />
          <circle cx="197" cy="145" r="4" fill="#fff" opacity="0.2" />
        </g>
      </g>
    </svg>
  )
}
