// Single-stroke "SK" monogram in a 270×210 box. The epicycles trace
// this forward, then retrace it backwards so the signal is closed and
// the DFT has no jump discontinuity (no Gibbs ringing).
export const MONOGRAM_PATH =
  'M150,42 C124,12 52,16 52,62 C52,106 150,96 150,146 C150,192 72,198 44,162 ' +
  'C60,184 150,196 186,190 L186,22 L186,112 L252,30 L186,112 L256,192'

export const MONOGRAM_BOX = { w: 300, h: 210 }

export function samplePath(d, count) {
  const svgNS = 'http://www.w3.org/2000/svg'
  const path = document.createElementNS(svgNS, 'path')
  path.setAttribute('d', d)
  const total = path.getTotalLength()
  const forward = Array.from({ length: count }, (_, i) => {
    const p = path.getPointAtLength((i / (count - 1)) * total)
    return { x: p.x, y: p.y }
  })
  return [...forward, ...forward.slice().reverse()]
}

// Complex DFT; returns epicycles sorted by amplitude (largest first).
export function dft(points) {
  const N = points.length
  const out = []
  for (let k = 0; k < N; k += 1) {
    let re = 0
    let im = 0
    for (let n = 0; n < N; n += 1) {
      const phi = (2 * Math.PI * k * n) / N
      const c = Math.cos(phi)
      const s = Math.sin(phi)
      re += points[n].x * c + points[n].y * s
      im += points[n].y * c - points[n].x * s
    }
    re /= N
    im /= N
    // Map k to a signed frequency so rotation direction is natural.
    const freq = k <= N / 2 ? k : k - N
    out.push({ freq, amp: Math.hypot(re, im), phase: Math.atan2(im, re) })
  }
  return out.sort((a, b) => b.amp - a.amp)
}

// Position of each circle centre at time t ∈ [0, 2π).
export function epicycleChain(cycles, t, origin, scale) {
  const chain = []
  let x = origin.x
  let y = origin.y
  for (const c of cycles) {
    const angle = c.freq * t + c.phase
    const nx = x + c.amp * scale * Math.cos(angle)
    const ny = y + c.amp * scale * Math.sin(angle)
    chain.push({ x, y, r: c.amp * scale, nx, ny })
    x = nx
    y = ny
  }
  return { chain, tip: { x, y } }
}
