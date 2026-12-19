// npm run build and npm run films share the same watercolour grain and cut-paper graphics. — GPT-6.3 Astra
import { createCanvas, Path2D } from '@napi-rs/canvas'
import type { SKRSContext2D as Pen } from '@napi-rs/canvas'
import { sequence } from './art.ts'

export const ink = '#15171c'
type Point = [number, number]
// Pigment settles into rough ridges as a wash dries. Layer large pools, tide marks and paper fibres. — GPT-6.3 Astra
function wash() {
  const size = 768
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
        0.14 +
        a * 0.23 +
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
      pixels.data[n + 3] = 255 * Math.min(0.85, Math.abs(pigment) * (pigment > 0 ? 1 : 0.63))
    }
  p.putImageData(pixels, 0, 0)
  return c
}
export const texture = wash()
export function paint(p: Pen, points: Point[], color: string, alpha = 1) {
  p.save()
  p.globalAlpha *= alpha
  p.beginPath()
  for (const [x, y] of points) p.lineTo(x, y)
  p.closePath()
  p.clip()
  const xx = points.map(([x]) => x),
    yy = points.map(([, y]) => y)
  const x = Math.min(...xx),
    y = Math.min(...yy),
    w = Math.max(...xx) - x,
    h = Math.max(...yy) - y
  p.fillStyle = color
  p.fillRect(x, y, w, h)
  p.drawImage(texture, x, y, w, h)
  p.restore()
}
export function scrap(p: Pen, x: number, y: number, w: number, h: number, c: string, flip = false) {
  paint(
    p,
    flip
      ? [
          [x + w * 0.09, y],
          [x + w, y + 0.09 * h],
          [x + w * 0.94, y + h],
          [x, y + 0.89 * h],
        ]
      : [
          [x, y + 0.13 * h],
          [x + w * 0.93, y],
          [x + w, y + 0.9 * h],
          [x + w * 0.11, y + h],
        ],
    c,
  )
}
export function stroke(p: Pen, path: string, weight = 3, colour = ink, fill?: string) {
  const line = new Path2D(path)
  if (fill) {
    p.fillStyle = fill
    p.fill(line)
  }
  p.lineWidth = weight
  p.strokeStyle = colour
  p.lineCap = 'round'
  p.lineJoin = 'round'
  p.stroke(line)
}
export function sparkle(p: Pen, x: number, y: number, r: number, color = ink) {
  p.save()
  p.translate(x, y)
  p.scale(r / 10, r / 10)
  stroke(p, 'M0 -12 Q1 -1 9 0 Q1 1 0 12 Q-1 1 -9 0 Q-1 -1 0 -12Z', 1.25, ink, color)
  p.restore()
}
// A slightly crooked terminal is the centre of Ethan’s “source code” view. — GPT-6.3 Astra
export function terminal() {
  const c = createCanvas(816, 816),
    p = c.getContext('2d')
  p.scale(3, 3)
  p.translate(4, 5)
  const line = (d: string, w = 3.6, fill?: string) => stroke(p, d, w, ink, fill)
  line('M37 218 Q96 211 167 210 Q226 211 234 220 Q214 230 111 231 Q44 230 37 218Z', 1.2, '#18191c')
  line('M60 180 L207 166 L211 207 L186 221 L52 217 L50 196Z', 4.1, 'white')
  paint(
    p,
    [
      [185, 183],
      [207, 171],
      [209, 206],
      [186, 219],
    ],
    '#f0a190',
  )
  line('M51 194 L183 196 L208 184 M184 196 L186 219 M63 206 L96 207 M105 207 L116 207', 2.6)
  line('M149 205 L170 206 L170 210 L149 209Z', 2.4, '#ff605d')
  line(
    'M30 66 Q29 51 42 48 L168 29 Q176 28 189 36 L226 57 Q236 62 234 78 L221 163 Q218 174 206 180 L179 192 Q171 197 152 195 L49 192 Q37 192 36 179Z',
    4.5,
    '#fffef9',
  )
  paint(
    p,
    [
      [177, 34],
      [229, 63],
      [232, 76],
      [218, 167],
      [211, 175],
      [177, 190],
      [188, 60],
    ],
    '#ffaf88',
  )
  paint(
    p,
    [
      [42, 50],
      [169, 30],
      [186, 37],
      [228, 63],
      [193, 61],
      [52, 74],
    ],
    '#ffed99',
    0.7,
  )
  line(
    'M32 63 Q31 51 46 49 L167 31 Q189 29 188 51 L181 179 Q181 197 164 195 L50 191 Q38 191 37 178Z',
    3.9,
    '#fffefa',
  )
  line(
    'M49 78 Q48 65 60 62 Q112 53 159 51 Q171 51 171 64 L167 138 Q166 151 155 152 L65 155 Q53 155 52 143Z',
    4,
    '#17191e',
  )
  paint(
    p,
    [
      [55, 75],
      [64, 68],
      [162, 56],
      [166, 61],
      [161, 144],
      [59, 149],
    ],
    '#55dbca',
  )
  line('M61 102 L61 81 Q61 74 70 73 L93 70 M66 110 L66 116', 3)
  stroke(p, 'M64 95 L65 81 L76 79 M83 78 L87 77', 3, 'white')
  line('M87 90 L106 104 L88 120 M116 117 L138 116', 7.8)
  line('M52 170 L55 180 M60 169 L63 180 M68 169 L71 180 M76 169 L79 180 M84 169 L87 180', 2.8)
  line('M148 173 Q147 165 155 165 Q163 165 162 173 Q161 180 155 180 Q148 180 148 173Z', 3, '#ff6d77')
  for (let i = 0; i < 4; i++) line('M' + (197 + i * 6) + ' ' + (67 + i * 2.8) + ' l-2 21', 2.4)
  for (let i = 0; i < 7; i++) line('M' + (185 + i * 4) + ' ' + (184 - i * 1.9) + ' l4 -12', 1.4)
  line('M21 86 L6 84 M24 73 L8 62 M29 47 L21 31 M218 192 L232 204 M227 183 L250 186', 3.3)
  sparkle(p, 218, 29, 13, '#ffdc3b')
  sparkle(p, 241, 44, 6)
  sparkle(p, 20, 179, 9)
  return c
}
