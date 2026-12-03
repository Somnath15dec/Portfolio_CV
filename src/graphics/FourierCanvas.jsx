import { useMemo } from 'react'
import { useCanvas } from '../hooks/useCanvas'
import { MONOGRAM_BOX, MONOGRAM_PATH, dft, epicycleChain, samplePath } from './fourier'

const SAMPLES = 260 // per direction → 520-point closed signal
const CYCLES = 140

export default function FourierCanvas({ className }) {
  const cycles = useMemo(() => {
    const pts = samplePath(MONOGRAM_PATH, SAMPLES).map((p) => ({
      x: p.x - MONOGRAM_BOX.w / 2,
      y: p.y - MONOGRAM_BOX.h / 2,
    }))
    const all = dft(pts)
    // The DC term (freq 0) sets the centre; keep it but skip drawing its circle.
    return all.slice(0, CYCLES)
  }, [])

  const period = SAMPLES * 2

  const ref = useCanvas({
    deps: [cycles],
    setup: (_ctx, { w, h }) => {
      const scale = Math.min(w / (MONOGRAM_BOX.w * 1.35), h / (MONOGRAM_BOX.h * 1.55))
      return { scale, origin: { x: w * 0.5, y: h * 0.52 }, trail: [] }
    },
    draw: (ctx, { w, h, state, tick, reduce }) => {
      ctx.clearRect(0, 0, w, h)
      const { scale, origin, trail } = state
      const step = reduce ? period / 2 - 1 : tick % period
      const t = (2 * Math.PI * step) / period
      const forward = step < period / 2

      if (reduce) {
        // Static: draw the finished monogram.
        trail.length = 0
        for (let i = 0; i < period / 2; i += 1) {
          trail.push(epicycleChain(cycles, (2 * Math.PI * i) / period, origin, scale).tip)
        }
      }

      const { chain, tip } = epicycleChain(cycles, t, origin, scale)

      // circles
      ctx.lineWidth = 1
      chain.forEach((c, i) => {
        if (c.r < 0.6 || cycles[i].freq === 0) return
        ctx.strokeStyle = i < 6 ? 'rgba(11,11,12,0.16)' : 'rgba(11,11,12,0.07)'
        ctx.beginPath()
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2)
        ctx.stroke()
      })

      // arms
      ctx.strokeStyle = 'rgba(11,11,12,0.55)'
      ctx.beginPath()
      chain.forEach((c, i) => {
        if (i === 0) ctx.moveTo(c.nx, c.ny)
        else ctx.lineTo(c.nx, c.ny)
      })
      ctx.stroke()

      // trail: grows on the forward pass, rewinds on the way back
      if (!reduce) {
        if (step === 0) trail.length = 0
        if (forward) trail.push(tip)
        else trail.pop()
      }

      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.strokeStyle = '#ff3d00'
      ctx.lineWidth = Math.max(2.5, scale * 2.4)
      ctx.beginPath()
      trail.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
      ctx.stroke()

      // pen tip
      ctx.fillStyle = '#0b0b0c'
      ctx.beginPath()
      ctx.arc(tip.x, tip.y, 4, 0, Math.PI * 2)
      ctx.fill()

      // readout
      ctx.font = '10px "Martian Mono", monospace'
      ctx.fillStyle = 'rgba(11,11,12,0.45)'
      ctx.fillText(`n=${CYCLES} epicycles`, 12, h - 30)
      ctx.fillText(`t=${t.toFixed(3)} rad`, 12, h - 14)
    },
  })

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
