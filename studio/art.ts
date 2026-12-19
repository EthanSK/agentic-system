// The site and video renderer share these drawing routines. — GPT-6.3 Astra
import { createCanvas, GlobalFonts, loadImage } from '@napi-rs/canvas'
import type { SKRSContext2D as Pen } from '@napi-rs/canvas'
import { readFileSync } from 'node:fs'
import { apps } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'

export const fonts = [
  ['@fontsource-variable/manrope', 'manrope-latin-wght-normal', 'Manrope'],
  ['@fontsource-variable/inter', 'inter-latin-wght-normal', 'Inter'],
  ['@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal', 'IBM Plex Mono'],
] as const
for (const [module, font, name] of fonts)
  GlobalFonts.registerFromPath('node_modules/' + module + '/files/' + font + '.woff2', name)
const tau = Math.PI * 2

/** Multiple waves of light wrap the same sphere. Leave space between bands for depth. — GPT-6.3 Astra */
export function core() {
  const canvas = createCanvas(1056, 1056),
    p = canvas.getContext('2d'),
    random = sequence(3492)
  p.translate(528, 528)
  p.scale(2.4, 2.4)
  p.globalCompositeOperation = 'lighter'
  glow(p, 0, 0, 218, '#304aff', 0.18)
  glow(p, -42, -35, 138, '#027cff', 0.27)
  glow(p, 42, 16, 145, '#7920ff', 0.26)
  const paints = ['#48e7ff', '#2086ff', '#7872ff', '#aa54ff', '#517bff', '#50dcff', '#3979ff']
  const strands = [
    [-0.68, 0.12, 0.46, 0.65],
    [0.38, 1.9, 0.28, 0.58],
    [-1.52, 3.5, 0.45, 0.6],
    [0.51, 2.74, 0.46, 0.51],
    [-0.14, 5.74, 0.36, 0.45],
    [1.43, 3.51, 0.27, 0.4],
  ]
  for (const [incline, phase, depth, power] of strands) {
    for (let line = 0; line < 140; line++) {
      const u = line / 139,
        v = u - 0.5
      const rgb = p.createLinearGradient(-103, -65, 101, 103)
      paints.forEach((col, i) => rgb.addColorStop(i / (paints.length - 1), col))
      p.strokeStyle = rgb
      p.beginPath()
      p.globalAlpha = (line % 19 === 0 ? 0.72 : 0.045 + 0.092 * random()) * power
      p.lineWidth = line % 19 === 0 ? 0.58 : 0.24
      for (let i = 0; i <= 480; i++) {
        const a = (i / 480) * tau
        const d = phase + a * 3 + v * 4 + 0.51 * Math.sin(a * 2 - v * 3 + phase)
        const z = Math.sin(a + phase) * depth + 0.33 * Math.sin(d) + v * 0.84
        const r =
          (105 + 8 * Math.sin(a * 2 + incline * 3) + 6 * Math.cos(a * 5 + phase + v * 1.4) + v * 11) *
          (1 - 0.88 * Math.tanh(1.23 * z * z))
        const x = r * Math.cos(a + incline),
          y = r * Math.sin(a + incline)
        if (i === 0) p.moveTo(x, y)
        else p.lineTo(x, y)
      }
      p.stroke()
    }
  }
  p.globalAlpha = 1
  for (let band = 0; band < 12; band++) {
    const angle = band * 0.76,
      col = paints[band % paints.length]
    const radius = 110 + Math.sin(band * 78) * 4.5
    for (let i = 0; i < 4100; i++) {
      const a = angle + (random() - 0.5) * 2.9
      const gap = random() + random() + random() - 1.5
      const r = radius + 5 * Math.sin(a * 4 + band * 1.32) + gap * (random() < 0.89 ? 13 : 54)
      const x = Math.cos(a) * r,
        y = Math.sin(a) * r
      p.fillStyle = col
      p.globalAlpha = random() * 0.76
      const sz = 0.13 + random() ** 6 * 0.74
      p.fillRect(x, y, sz, sz)
      if (i % 118 === 0) glow(p, x, y, 5, col, 0.69)
    }
  }
  p.globalAlpha = 1
  for (const [x, y, c] of [
    [-92, -41, '#38dfff'],
    [26, -93, '#789eff'],
    [61, 78, '#ce6fff'],
    [96, -9, '#7f6bff'],
    [-27, 89, '#3ca6ff'],
  ] as const) {
    glow(p, x, y, 55, c, 0.44)
    glow(p, x, y, 14, c, 0.86)
    glow(p, x, y, 3.3, '#ffffff', 1)
  }
  return canvas
}
export function sky() {
  const canvas = createCanvas(2440, 1460),
    p = canvas.getContext('2d'),
    random = sequence(5237)
  p.globalCompositeOperation = 'lighter'
  for (let n = 0; n < 5700; n++) {
    const x = random() * 2440,
      y = random() * 1460,
      r = random() ** 7
    const c = n % 8 === 0 ? '#b8a0ff' : n % 2 === 0 ? '#7895ff' : '#a7deff'
    p.globalAlpha = 0.15 + random() * 0.77
    p.fillStyle = c
    p.beginPath()
    p.arc(x, y, 0.38 + r * 1.45, 0, tau)
    p.fill()
    if (r > 0.88) {
      glow(p, x, y, 9, c, 0.38)
    }
    if (n % 157 === 0) {
      p.fillStyle = '#c9edff'
      p.fillRect(x - 5, y - 0.4, 10, 0.8)
      p.fillRect(x - 0.4, y - 5, 0.8, 10)
    }
  }
  return canvas
}
export function glow(p: Pen, x: number, y: number, r: number, color: string, opacity: number) {
  const g = p.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, color)
  g.addColorStop(0.47, color + '5e')
  g.addColorStop(1, color + '00')
  p.save()
  p.globalAlpha *= opacity
  p.fillStyle = g
  p.fillRect(x - r, y - r, 2 * r, 2 * r)
  p.restore()
}
export function sequence(s: number) {
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}
export function shape(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
) {
  p.beginPath()
  p.roundRect(x, y, w, h, r)
  p.fillStyle = fill
  p.fill()
  if (stroke) {
    p.lineWidth = 1.45
    p.strokeStyle = stroke
    p.stroke()
  }
}
export function type(
  p: Pen,
  words: string,
  x: number,
  y: number,
  size: number,
  color = '#f5f7ff',
  weight = 600,
  font = 'Manrope',
  max = 1260,
) {
  p.font = weight + ' ' + size + 'px "' + font + '"'
  p.fillStyle = color
  p.textAlign = 'center'
  p.textBaseline = 'middle'
  p.fillText(words, x, y, max)
}
export function glyph(name: string) {
  return readFileSync('node_modules/lucide-static/icons/' + name + '.svg', 'utf8')
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .split('</svg>')[0]
    .trim()
}
export async function drawIcon(id: AppId) {
  const { icon, color } = apps[id]
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224" viewBox="0 0 24 24" fill="none" stroke="' +
    color +
    '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
    glyph(icon) +
    '</svg>'
  return loadImage(Buffer.from(svg))
}
