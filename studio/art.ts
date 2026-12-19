// The site and video renderer share these drawing routines. — GPT-6.3 Astra
import { GlobalFonts, loadImage } from '@napi-rs/canvas'
import type { SKRSContext2D as Pen } from '@napi-rs/canvas'
import { readFileSync } from 'node:fs'
import { texture } from './wash.ts'
import { apps, colours, foreground } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'

import { fonts, displayFont } from './typeface.ts'
const painted = new Set<string>(Object.values(colours))
export const ink = '#090909'
if (!GlobalFonts.register(await displayFont(), 'Microgramma')) throw Error('Could not register Microgramma')
for (const [module, font, name] of fonts) {
  if (!GlobalFonts.registerFromPath('node_modules/' + module + '/files/' + font + '.woff2', name))
    throw Error('Could not register ' + name)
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
  p.roundRect(x, y, w, h, Math.min(r, 1))
  p.fillStyle = fill
  p.fill()
  if (painted.has(fill) && w >= 16 && h >= 12) {
    p.save()
    p.globalAlpha *= 0.67
    p.drawImage(texture, x, y, w, h)
    p.restore()
  }
  if (stroke) {
    p.lineWidth = 2.75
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
  color = ink,
  weight = 600,
  font = 'Microgramma',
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
    foreground(apps[id].color) +
    '" stroke-width="2.25" stroke-linecap="square" stroke-linejoin="miter">' +
    glyph(icon) +
    '</svg>'
  return loadImage(Buffer.from(svg))
}
