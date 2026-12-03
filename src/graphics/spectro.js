// Colour map for the spectrogram: white → cobalt → signal → ink.
// Low energy stays white so the plot sits naturally on a white page.
const STOPS = [
  [0, [255, 255, 255]],
  [0.35, [196, 200, 255]],
  [0.6, [31, 43, 255]],
  [0.82, [255, 61, 0]],
  [1, [11, 11, 12]],
]

export const LUT = Array.from({ length: 256 }, (_, i) => {
  const v = i / 255
  let a = STOPS[0]
  let b = STOPS[STOPS.length - 1]
  for (let s = 0; s < STOPS.length - 1; s += 1) {
    if (v >= STOPS[s][0] && v <= STOPS[s + 1][0]) {
      a = STOPS[s]
      b = STOPS[s + 1]
      break
    }
  }
  const k = (v - a[0]) / (b[0] - a[0] || 1)
  const c = a[1].map((x, j) => Math.round(x + (b[1][j] - x) * k))
  return `rgb(${c[0]},${c[1]},${c[2]})`
})

const gauss = (x, mu, sigma) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma))

/**
 * Synthetic energy for one spectrogram column.
 * bins: number of frequency bins (0 = lowest frequency)
 * drone: 0..1 blend of the drone's harmonic stack
 */
export function column(bins, t, drone) {
  const out = new Float32Array(bins)
  const f0 = bins * 0.12 + Math.sin(t * 1.7) * 1.2 + Math.sin(t * 0.37) * 0.8 // rotor wobble
  const gust = Math.max(0, Math.sin(t * 0.6) * Math.sin(t * 2.3)) * 0.35
  const burst = Math.random() < 0.01 ? 0.22 : 0 // a passing car / door slam

  for (let i = 0; i < bins; i += 1) {
    const f = i / bins
    // pink-ish ambient: energetic at the bottom, fading upward
    let e = 0.42 * Math.pow(1 - f, 2.2) + Math.random() * 0.17 + gust * (1 - f)
    e += burst * (0.6 + Math.random() * 0.4) * Math.pow(1 - f, 1.5)
    // bird chirp occasionally, high and narrow
    if (Math.sin(t * 0.9) > 0.97) e += gauss(i, bins * (0.7 + Math.sin(t * 9) * 0.05), 1.2) * 0.5

    if (drone > 0) {
      for (let k = 1; k <= 6; k += 1) {
        e += drone * gauss(i, f0 * k, 0.9 + k * 0.15) * (0.95 / Math.sqrt(k))
      }
    }
    out[i] = Math.min(1, e)
  }
  return out
}
