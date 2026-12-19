// A single irregular wash for the solid colour fields in the interface and films. — GPT-6.3 Astra
import { createCanvas } from '@napi-rs/canvas'
function sequence(s: number) {
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

// Pigment settles into rough ridges as a wash dries. Layer large pools, tide marks and paper fibres. — GPT-6.3 Astra
function wash() {
  const size = 512
  const c = createCanvas(size, size),
    p = c.getContext('2d'),
    pixels = p.createImageData(size, size)
  const rnd = sequence(456219)
  const grid = Float32Array.from({ length: 256 * 256 }, () => rnd() * 2 - 1)
  function noise(x: number, y: number) {
    const u = Math.floor(x),
      v = Math.floor(y)
    const nx = (u + 1) & 255,
      ny = ((v + 1) & 255) * 256,
      ix = u & 255,
      iy = (v & 255) * 256
    const s = x - u,
      t = y - v,
      a = s * s * (3 - 2 * s),
      b = t * t * (3 - 2 * t)
    return (
      (grid[iy + ix] * (1 - a) + grid[iy + nx] * a) * (1 - b) +
      (grid[ny + ix] * (1 - a) + grid[ny + nx] * a) * b
    )
  }
  function clouds(x: number, y: number) {
    let sum = 0,
      amp = 0.68
    for (let i = 0; i < 7; i++) {
      sum += noise(x, y) * amp
      const nx = x * 1.78 + y * 1.02
      y = y * 1.78 - x * 1.02
      x = nx
      amp *= 0.59
    }
    return sum
  }
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const u = x / size,
        v = y / size
      const a = clouds(51 + u * 4, v * 4)
      const b = clouds(7.5 * u + a * 0.76, 7.5 * v + a * 0.77)
      const granules = rnd() + rnd() + rnd() - 1.5
      const pool = Math.sin((a + b * 0.33) * 10)
      const pigment =
        0.025 +
        a * 0.19 +
        b * 0.14 +
        granules * 0.204 +
        noise(0.32 * x, 0.47 * y) * 0.068 -
        Math.max(0, pool - 0.89) * 0.66 +
        Math.max(0, granules - 1) * 0.68
      const n = (x + y * size) * 4
      const value = pigment > 0 ? 255 : 21
      pixels.data[n] = value
      pixels.data[n + 1] = value
      pixels.data[n + 2] = pigment > 0 ? 253 : 62
      pixels.data[n + 3] = 255 * Math.min(0.3, Math.abs(pigment) * (pigment > 0 ? 1 : 0.63))
    }
  p.putImageData(pixels, 0, 0)
  return c
}
export const texture = wash()
