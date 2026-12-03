import { useCanvas } from '../hooks/useCanvas'

// ── constants ──
const LAYERS = [4, 6, 8, 6, 4, 2] // nodes per layer
const NODE_R = 5
const SIGNAL_SPEED = 0.012
const PARTICLE_COUNT = 28

// ── helpers ──
function lerp(a, b, t) {
  return a + (b - a) * t
}

function buildNetwork(w, h) {
  const padX = w * 0.12
  const padY = h * 0.14
  const usableW = w - padX * 2
  const usableH = h - padY * 2
  const nodes = []
  const edges = []

  LAYERS.forEach((count, li) => {
    const x = padX + (usableW * li) / (LAYERS.length - 1)
    for (let ni = 0; ni < count; ni++) {
      const y = padY + (usableH * (ni + 0.5)) / count
      nodes.push({ x, y, layer: li, pulse: Math.random() * Math.PI * 2 })
    }
  })

  // connect adjacent layers
  let offset = 0
  for (let li = 0; li < LAYERS.length - 1; li++) {
    const nextOffset = offset + LAYERS[li]
    for (let a = offset; a < nextOffset; a++) {
      for (let b = nextOffset; b < nextOffset + LAYERS[li + 1]; b++) {
        // skip some edges for a cleaner look (keep ~65%)
        if (Math.random() > 0.65) continue
        edges.push({ a, b, weight: 0.3 + Math.random() * 0.7 })
      }
    }
    offset = nextOffset
  }

  return { nodes, edges }
}

function buildSignals(edges) {
  return Array.from({ length: Math.min(edges.length, 18) }, (_, i) => ({
    edge: i % edges.length,
    t: Math.random(),
    speed: SIGNAL_SPEED * (0.6 + Math.random() * 0.8),
    forward: Math.random() > 0.3,
  }))
}

function buildParticles(w, h) {
  const chars = ['0', '1', 'Σ', '∂', 'λ', '∇', 'θ', 'μ', 'σ', 'w', 'b', 'η', '∞', 'π']
  return Array.from({ length: PARTICLE_COUNT }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    vx: (Math.random() - 0.5) * 0.25,
    vy: -0.15 - Math.random() * 0.25,
    char: chars[Math.floor(Math.random() * chars.length)],
    alpha: 0.08 + Math.random() * 0.12,
    size: 8 + Math.random() * 6,
  }))
}

// ── component ──
export default function NeuralNetCanvas({ className }) {
  const ref = useCanvas({
    deps: [],
    setup: (_ctx, { w, h }) => {
      const net = buildNetwork(w, h)
      const signals = buildSignals(net.edges)
      const particles = buildParticles(w, h)
      return { net, signals, particles, w, h }
    },
    draw: (ctx, { w, h, state, time, reduce }) => {
      if (!state) return
      const { net, signals, particles } = state

      ctx.clearRect(0, 0, w, h)

      // ── floating math particles ──
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      particles.forEach((p) => {
        if (!reduce) {
          p.x += p.vx
          p.y += p.vy
          if (p.y < -10) {
            p.y = h + 10
            p.x = Math.random() * w
          }
          if (p.x < -10) p.x = w + 10
          if (p.x > w + 10) p.x = -10
        }
        ctx.font = `${p.size}px "Martian Mono", monospace`
        ctx.fillStyle = `rgba(255, 61, 0, ${p.alpha})`
        ctx.fillText(p.char, p.x, p.y)
      })

      // ── edges (synapses) ──
      net.edges.forEach((e) => {
        const a = net.nodes[e.a]
        const b = net.nodes[e.b]
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = `rgba(11, 11, 12, ${0.06 * e.weight})`
        ctx.lineWidth = 0.8
        ctx.stroke()
      })

      // ── travelling signals ──
      const signalColor = '#ff3d00'
      signals.forEach((s) => {
        if (!reduce) {
          s.t += s.speed
          if (s.t > 1) {
            s.t = 0
            s.edge = Math.floor(Math.random() * net.edges.length)
            s.forward = Math.random() > 0.3
          }
        }
        const e = net.edges[s.edge]
        if (!e) return
        const a = net.nodes[e.a]
        const b = net.nodes[e.b]
        const t = s.forward ? s.t : 1 - s.t
        const sx = lerp(a.x, b.x, t)
        const sy = lerp(a.y, b.y, t)
        const r = 2.5

        // glow
        const grad = ctx.createRadialGradient(sx, sy, 0, sx, sy, r * 4)
        grad.addColorStop(0, 'rgba(255, 61, 0, 0.5)')
        grad.addColorStop(1, 'rgba(255, 61, 0, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(sx, sy, r * 4, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = signalColor
        ctx.beginPath()
        ctx.arc(sx, sy, r, 0, Math.PI * 2)
        ctx.fill()
      })

      // ── nodes ──
      net.nodes.forEach((n) => {
        const pulse = reduce ? 0.7 : 0.5 + 0.5 * Math.sin(time * 2.2 + n.pulse)
        const r = NODE_R * (0.8 + 0.3 * pulse)
        const isIO = n.layer === 0 || n.layer === LAYERS.length - 1

        // outer glow
        const grad = ctx.createRadialGradient(n.x, n.y, r * 0.3, n.x, n.y, r * 2.6)
        grad.addColorStop(0, `rgba(255, 61, 0, ${0.15 * pulse})`)
        grad.addColorStop(1, 'rgba(255, 61, 0, 0)')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.arc(n.x, n.y, r * 2.6, 0, Math.PI * 2)
        ctx.fill()

        // node body
        ctx.beginPath()
        ctx.arc(n.x, n.y, r, 0, Math.PI * 2)
        ctx.fillStyle = isIO
          ? `rgba(255, 61, 0, ${0.7 + 0.3 * pulse})`
          : `rgba(11, 11, 12, ${0.25 + 0.35 * pulse})`
        ctx.fill()

        // ring
        ctx.strokeStyle = isIO
          ? `rgba(255, 61, 0, ${0.4 + 0.3 * pulse})`
          : `rgba(11, 11, 12, ${0.12 + 0.1 * pulse})`
        ctx.lineWidth = 1
        ctx.stroke()
      })

      // ── readout labels ──
      ctx.font = '10px "Martian Mono", monospace'
      ctx.fillStyle = 'rgba(11,11,12,0.40)'
      ctx.textAlign = 'left'

      const layerLabel = LAYERS.join(' → ')
      ctx.fillText(`arch=[${layerLabel}]`, 12, h - 30)

      const epoch = reduce ? 1000 : Math.floor(time * 12)
      ctx.fillText(`epoch=${epoch}  loss=0.${String(Math.max(1, 42 - epoch % 40)).padStart(3, '0')}`, 12, h - 14)
    },
  })

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
