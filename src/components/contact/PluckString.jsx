import { useEffect, useRef } from 'react'

const W = 1000
const H = 120
const MID = H / 2

// Guitar notes (open strings): E2, A2, D3, G3, B3, E4
const NOTES = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63]

// Karplus-Strong pluck synthesis via Web Audio API
function playPluck(cx, cy) {
  const ctx = new (window.AudioContext || window.webkitAudioContext)()

  // Pick note based on horizontal position along string
  const noteIdx = Math.floor((cx / W) * NOTES.length)
  const freq = NOTES[Math.min(noteIdx, NOTES.length - 1)]

  // Amplitude based on how far the string was bent
  const bend = Math.abs(cy - MID) / (H / 2)
  const volume = Math.min(0.35, 0.08 + bend * 0.3)

  const sampleRate = ctx.sampleRate
  const bufferSize = Math.round(sampleRate / freq)
  const duration = 1.5

  const buffer = ctx.createBuffer(1, sampleRate * duration, sampleRate)
  const data = buffer.getChannelData(0)

  // Initialize with noise burst
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * volume
  }

  // Karplus-Strong: averaging filter for string-like decay
  for (let i = bufferSize; i < data.length; i++) {
    data[i] = (data[i - bufferSize] + data[i - bufferSize + 1]) * 0.498
  }

  const source = ctx.createBufferSource()
  source.buffer = buffer

  // Gentle low-pass for warmth
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 2000 + bend * 3000

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(1, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)

  source.connect(filter)
  filter.connect(gain)
  gain.connect(ctx.destination)
  source.start()
  source.onended = () => ctx.close()
}

// A horizontal "string" that bends toward the cursor and, when released,
// oscillates back like a plucked guitar string (damped spring).
export default function PluckString() {
  const svg = useRef(null)
  const path = useRef(null)

  useEffect(() => {
    const el = svg.current
    const line = path.current
    if (!el || !line) return undefined

    const s = { cx: W / 2, cy: MID, vy: 0, grab: false }
    let raf = 0
    let running = false

    const draw = () => {
      line.setAttribute('d', `M0,${MID} Q${s.cx.toFixed(1)},${s.cy.toFixed(1)} ${W},${MID}`)
    }

    const loop = () => {
      if (!s.grab) {
        const force = (MID - s.cy) * 0.16
        s.vy = (s.vy + force) * 0.88
        s.cy += s.vy
      }
      draw()
      const settled = !s.grab && Math.abs(s.vy) < 0.02 && Math.abs(s.cy - MID) < 0.05
      if (settled) {
        s.cy = MID
        draw()
        running = false
        return
      }
      raf = requestAnimationFrame(loop)
    }

    const wake = () => {
      if (running) return
      running = true
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const x = ((e.clientX - r.left) / r.width) * W
      const y = ((e.clientY - r.top) / r.height) * H
      const inside = x >= 0 && x <= W && y >= -20 && y <= H + 20
      if (inside) {
        s.grab = true
        s.cx = x
        // the control point overshoots so the curve actually reaches the cursor
        s.cy = MID + (y - MID) * 2
        s.vy = 0
        wake()
      } else if (s.grab) {
        // String released — play the pluck sound!
        const bendAmount = Math.abs(s.cy - MID)
        if (bendAmount > 3) {
          playPluck(s.cx, s.cy)
        }
        s.grab = false
        wake()
      }
    }
    const onLeave = () => {
      if (s.grab) {
        const bendAmount = Math.abs(s.cy - MID)
        if (bendAmount > 3) {
          playPluck(s.cx, s.cy)
        }
      }
      s.grab = false
      wake()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)
    draw()
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  return (
    <svg ref={svg} className="pluck" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <path ref={path} fill="none" stroke="#0b0b0c" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      <circle cx="0" cy={MID} r="5" fill="#ff3d00" />
      <circle cx={W} cy={MID} r="5" fill="#ff3d00" />
    </svg>
  )
}
