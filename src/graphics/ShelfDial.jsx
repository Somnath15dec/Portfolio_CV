import { useEffect, useMemo, useState } from 'react'
import './ShelfDial.css'

// Illustrative replay of Shelf as a little record player: pick a mood, the
// record spins up and a short queue is decoded into Semantic IDs. The
// Familiar ↔ Discover dial swaps your usual clusters for new ones and
// shifts the record's colour from cobalt (yours) to orange (new).

const PROMPTS = [
  {
    text: 'calm, 3 a.m. study session',
    familiar: [
      ['a_17', 'b_203', 'ambient piano'],
      ['a_17', 'b_61', 'lo-fi, rain'],
      ['a_12', 'b_88', 'soft strings'],
      ['a_17', 'b_9', 'warm pads'],
    ],
    discover: [
      ['a_44', 'b_12', 'field recordings'],
      ['a_91', 'b_150', 'slow city-pop'],
      ['a_70', 'b_33', 'bansuri, raga'],
      ['a_28', 'b_199', 'quiet post-rock'],
    ],
  },
  {
    text: 'I got the job!',
    familiar: [
      ['a_12', 'b_140', 'bright indie pop'],
      ['a_17', 'b_31', 'handclap anthems'],
      ['a_12', 'b_8', 'funk horns'],
      ['a_12', 'b_19', 'dance-pop'],
    ],
    discover: [
      ['a_80', 'b_4', 'bhangra dhol'],
      ['a_55', 'b_21', 'afrobeats'],
      ['a_39', 'b_177', 'brass band'],
      ['a_92', 'b_15', 'k-pop anthem'],
    ],
  },
  {
    text: 'rainy evening, nostalgic',
    familiar: [
      ['a_17', 'b_77', 'mellow folk'],
      ['a_12', 'b_52', '70s soft rock'],
      ['a_12', 'b_60', 'dream pop'],
      ['a_17', 'b_19', 'bittersweet acoustic'],
    ],
    discover: [
      ['a_31', 'b_101', 'old bollywood'],
      ['a_66', 'b_40', 'bossa nova'],
      ['a_74', 'b_2', 'fado'],
      ['a_48', 'b_66', 'hazy shoegaze'],
    ],
  },
]

const ROWS = 4
const NOTES = ['♪', '♫', '♩', '♬', '♪']
const BARS = 14

export default function ShelfDial() {
  const [pi, setPi] = useState(0)
  const [dial, setDial] = useState(0.3)
  const [step, setStep] = useState(0)
  const [touched, setTouched] = useState(false)

  const novelty = 0.18 + 0.8 * dial
  const relevance = 0.83 - 0.06 * dial
  const nNew = Math.round(ROWS * novelty)

  const rows = useMemo(() => {
    const p = PROMPTS[pi]
    return Array.from({ length: ROWS }, (_, i) =>
      i >= ROWS - nNew ? { id: p.discover[i], isNew: true } : { id: p.familiar[i], isNew: false },
    )
  }, [pi, nNew])

  // rows "decode" one after another
  useEffect(() => {
    setStep(0)
    const id = setInterval(() => {
      setStep((s) => {
        if (s >= ROWS + 2) clearInterval(id)
        return s + 1
      })
    }, 140)
    return () => clearInterval(id)
  }, [pi, nNew])

  // auto-cycle moods until the visitor interacts
  useEffect(() => {
    if (touched) return undefined
    const id = setInterval(() => setPi((v) => (v + 1) % PROMPTS.length), 6500)
    return () => clearInterval(id)
  }, [touched])

  // label colour slides from cobalt (familiar) to signal orange (discover)
  const hue = Math.round(234 + (375 - 234) * dial) % 360

  return (
    <div className="shelf" style={{ '--disc': `hsl(${hue} 95% 55%)` }}>
      <div className="shelf__head mono">
        <span>
          <span className="shelf__led" /> shelf · now spinning
        </span>
        <span>illustrative</span>
      </div>

      <div className="shelf__player">
        <div className="shelf__deck">
          <svg className="shelf__vinyl" viewBox="0 0 200 200" aria-hidden="true" key={pi}>
            <circle cx="100" cy="100" r="98" fill="#111114" />
            {[88, 80, 72, 64, 56, 48].map((r) => (
              <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#2a2a30" strokeWidth="1" />
            ))}
            <path d="M30 60 A80 80 0 0 1 80 22" stroke="#fff" strokeOpacity="0.16" strokeWidth="6" fill="none" strokeLinecap="round" />
            <circle cx="100" cy="100" r="34" fill="var(--disc)" />
            <circle cx="100" cy="100" r="34" fill="url(#shelf-label)" />
            <text x="100" y="94" textAnchor="middle" className="shelf__label-t">SHELF</text>
            <text x="100" y="112" textAnchor="middle" className="shelf__label-s">
              {Math.round(novelty * 100)}% new
            </text>
            <circle cx="100" cy="100" r="3.5" fill="#f4f4f6" />
            <defs>
              <radialGradient id="shelf-label" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
                <stop offset="1" stopColor="#000" stopOpacity="0.15" />
              </radialGradient>
            </defs>
          </svg>
          <svg className="shelf__arm" viewBox="0 0 80 140" aria-hidden="true">
            <circle cx="62" cy="16" r="11" fill="#2a2a30" />
            <circle cx="62" cy="16" r="4" fill="#8a8b91" />
            <path d="M62 16 L56 96 L36 122" stroke="#8a8b91" strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="26" y="116" width="16" height="10" rx="2" transform="rotate(-40 34 121)" fill="#2a2a30" />
          </svg>
          <span className="shelf__notes" aria-hidden="true">
            {NOTES.map((n, i) => (
              <i key={i} style={{ '--i': i }}>
                {n}
              </i>
            ))}
          </span>
        </div>

        <div className="shelf__side">
          <p className="mono shelf__pre">mood ›</p>
          <p className="shelf__text" key={pi}>
            “{PROMPTS[pi].text}”
          </p>
          <div className="shelf__eq" aria-hidden="true">
            {Array.from({ length: BARS }, (_, i) => (
              <i key={i} style={{ animationDuration: `${0.55 + ((i * 37) % 5) * 0.12}s`, animationDelay: `${i * -0.17}s` }} />
            ))}
          </div>
          <div className="shelf__chips">
            {PROMPTS.map((p, i) => (
              <button
                key={p.text}
                className={`shelf__chip mono ${i === pi ? 'is-on' : ''}`}
                onClick={() => {
                  setTouched(true)
                  setPi(i)
                }}
                data-hot
              >
                {['☾ calm', '★ hype', '☂ rainy'][i]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <ol className="shelf__list">
        {rows.map((r, i) => (
          <li key={`${pi}-${i}-${r.isNew}`} className={`shelf__row ${r.isNew ? 'is-new' : ''} ${step > i ? 'is-on' : ''}`}>
            <span className="shelf__play" aria-hidden="true">
              ▶
            </span>
            <span className="shelf__tag">{r.id[2]}</span>
            <span className="shelf__sid mono">
              &lt;{r.id[0]}&gt;&lt;{r.id[1]}&gt;…
            </span>
            <span className="shelf__badge mono">{r.isNew ? 'new' : 'yours'}</span>
          </li>
        ))}
      </ol>

      <div className="shelf__foot">
        <div className="shelf__dial">
          <div className="shelf__dial-labels mono">
            <span>Familiar</span>
            <span>Discover</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value={dial}
            onChange={(e) => {
              setTouched(true)
              setDial(Number(e.target.value))
            }}
            aria-label="Familiar to Discover dial"
            className="shelf__range"
          />
        </div>
        <div className="shelf__stats mono">
          <div>
            <span>novelty</span>
            <b>{Math.round(novelty * 100)}%</b>
          </div>
          <div>
            <span>relevance</span>
            <b>{relevance.toFixed(2)}</b>
          </div>
        </div>
      </div>
    </div>
  )
}
