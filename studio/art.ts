// The site and video renderer share these drawing routines. — GPT-6.3 Astra
import { GlobalFonts, loadImage } from '@napi-rs/canvas'
import type { SKRSContext2D as Pen } from '@napi-rs/canvas'
import { readFileSync } from 'node:fs'
import { apps } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'

export const fonts = [
  ['@fontsource-variable/bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal', 'Bricolage'],
  ['@fontsource-variable/inter', 'inter-latin-wght-normal', 'Inter'],
  ['@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal', 'IBM Plex Mono'],
] as const
for (const [module, font, name] of fonts)
  GlobalFonts.registerFromPath('node_modules/' + module + '/files/' + font + '.woff2', name)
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
  color = '#14151b',
  weight = 600,
  font = 'Bricolage',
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
  const { icon } = apps[id]
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224" viewBox="0 0 24 24" fill="none" stroke="' +
    '#15171c' +
    '" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">' +
    glyph(icon) +
    '</svg>'
  return loadImage(Buffer.from(svg))
}
