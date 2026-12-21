// Lettering and symbols for the images drawn during the site build. The films use demo.html. — GPT-6.3 Astra
import { GlobalFonts } from '@napi-rs/canvas'
import type { SKRSContext2D as Pen } from '@napi-rs/canvas'
import { readFileSync } from 'node:fs'
import { fonts, displayFont } from './typeface.ts'

export const ink = '#090909'
if (!GlobalFonts.register(await displayFont(), 'Microgramma')) throw Error('Could not register Microgramma')
for (const [module, font, name] of fonts) {
  if (!GlobalFonts.registerFromPath('node_modules/' + module + '/files/' + font + '.woff2', name))
    throw Error('Could not register ' + name)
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
