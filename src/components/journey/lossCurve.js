export const VIEW = { w: 1000, h: 360, left: 50, right: 970, top: 30, bottom: 320 }

export const xAt = (i, n) => VIEW.left + (i / (n - 1)) * (VIEW.right - VIEW.left)
export const yAt = (loss) => VIEW.bottom - loss * (VIEW.bottom - VIEW.top)

// Deterministic pseudo-noise so the curve looks the same on every render.
const noise = (x) => {
  const s = Math.sin(x * 12.9898) * 43758.5453
  return s - Math.floor(s) - 0.5
}

const smooth = (t) => t * t * (3 - 2 * t)

/**
 * Build a noisy "training loss" path through the given loss values.
 * `offset` lifts the curve (validation loss sits a little higher),
 * `jitter` scales the per-step noise.
 */
export function lossPath(losses, { offset = 0, jitter = 1, seed = 0 } = {}) {
  const n = losses.length
  const steps = 240
  let d = ''
  for (let s = 0; s <= steps; s += 1) {
    const u = (s / steps) * (n - 1)
    const i = Math.min(n - 2, Math.floor(u))
    const t = smooth(u - i)
    const base = losses[i] + (losses[i + 1] - losses[i]) * t
    const amp = 0.05 * jitter * (0.35 + base)
    const loss = base + offset * base + noise(s + seed) * amp
    const x = VIEW.left + (s / steps) * (VIEW.right - VIEW.left)
    d += `${s ? 'L' : 'M'}${x.toFixed(1)},${yAt(Math.max(0.02, loss)).toFixed(1)}`
  }
  return d
}
