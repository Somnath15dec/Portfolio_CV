import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { ask, modelInfo, suggestions, TARGET_LABELS } from '../../data/cvModel'
import { scrollToId } from '../../hooks/useSmoothScroll'
import Robot from './Robot'
import './AskBot.css'

const HELLO = {
  say: "Hi, I'm Somnath's bot! Ask me anything about him and I'll **show you where to look**.",
  target: null,
}

// **bold** and [label](url) only: enough for the robot's one-liners.
function renderInline(text) {
  const out = []
  const re = /\*\*(.+?)\*\*|\[(.+?)\]\((.+?)\)/g
  let last = 0
  let m
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    if (m[1]) out.push(<b key={k++}>{m[1]}</b>)
    else
      out.push(
        <a key={k++} href={m[3]} target="_blank" rel="noreferrer">
          {m[2]}
        </a>,
      )
    last = m.index + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

function flash(id) {
  const el = document.getElementById(id)
  if (!el) return
  el.classList.remove('ask-flash')
  void el.offsetWidth // restart the animation
  el.classList.add('ask-flash')
  setTimeout(() => el.classList.remove('ask-flash'), 2400)
}

export default function AskBot() {
  const [q, setQ] = useState('')
  const [answer, setAnswer] = useState(HELLO)
  const [mood, setMood] = useState('idle')
  const [waveKey, setWaveKey] = useState(0)
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms))

  // Scroll only when the visitor picks an option, then flash the target.
  const go = (target) => {
    scrollToId(target)
    later(() => flash(target), 1100)
  }

  const submit = (text) => {
    const question = (text ?? q).trim()
    if (!question || mood === 'thinking') return
    timers.current.forEach(clearTimeout)
    timers.current = []
    setQ('')
    setMood('thinking')

    later(() => {
      const res = ask(question)
      setAnswer({ ...res, question })
      setMood('talking')
      if (res.id === 'greeting') setWaveKey((v) => v + 1)
      later(() => setMood('idle'), 2200)
    }, 550)
  }

  return (
    <div className="askbot">
      <div className="askbot__stage">
        <div className="askbot__robot">
          <Robot mood={mood} waveKey={waveKey} />
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={answer.question || 'hello'}
            className="askbot__bubble"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-live="polite"
          >
            {answer.question && <p className="askbot__q mono">“{answer.question}”</p>}
            <p className="askbot__say">
              {mood === 'thinking' ? (
                <span className="askbot__dots">
                  <i />
                  <i />
                  <i />
                </span>
              ) : (
                renderInline(answer.say)
              )}
            </p>
            {mood !== 'thinking' && (answer.target || answer.also?.length > 0) && (
              <div className="askbot__opts">
                {answer.target && (
                  <button className="askbot__jump askbot__jump--main mono" onClick={() => go(answer.target)} data-hot>
                    Go to {TARGET_LABELS[answer.target] || 'details'} ↓
                  </button>
                )}
                {answer.also?.map((t) => (
                  <button key={t} className="askbot__jump mono" onClick={() => go(t)} data-hot>
                    {TARGET_LABELS[t] || t} ↓
                  </button>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <form
        className="askbot__form"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <span className="askbot__prompt mono" aria-hidden="true">
          ask›
        </span>
        <input
          className="askbot__input"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="projects, skills, internships…"
          aria-label="Ask a question about Somnath"
          id="askbot-input"
          autoComplete="off"
        />
        <button className="askbot__go mono" disabled={!q.trim() || mood === 'thinking'} data-hot>
          ↵
        </button>
      </form>

      <div className="askbot__chips">
        {suggestions.map((s) => (
          <button key={s} className="askbot__chip mono" onClick={() => submit(s)} data-hot>
            {s}
          </button>
        ))}
      </div>

      <span className="askbot__model mono">
        tf-idf · {modelInfo.docs} docs · {modelInfo.terms} terms
      </span>
    </div>
  )
}
