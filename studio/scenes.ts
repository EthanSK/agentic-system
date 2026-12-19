// A short illustrated action for each narrated example. All examples use invented interface content. — GPT-6.3 Astra
import type { SKRSContext2D as Pen } from '@napi-rs/canvas'
import { shape, type, glow } from './art.ts'
import { colours, foreground } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
export type Scene =
  | 'phone'
  | 'capture'
  | 'select'
  | 'prompt'
  | 'reply'
  | 'macs'
  | 'evidence'
  | 'buttons'
  | 'diff'
  | 'staged'
  | 'bass'
  | 'note'
  | 'batch'
  | 'fix'
  | 'list'
  | 'talk'
  | 'link'
  | 'record'
type Tile = (app: AppId, x: number, y: number, size: number) => void
export function illustrate(
  scene: Scene | undefined,
  p: Pen,
  t: number,
  seconds: number,
  col: string,
  tile: Tile,
) {
  const reveal = (start: number, length = 0.28) => 1 - (1 - Math.min(1, Math.max(0, (t - start) / length))) ** 3
  const box = (x: number, y: number, w: number, h: number) =>
    shape(p, x - w / 2, y - h / 2, w, h, 17, '#ffffff', '#14161b')
  const line = (x: number, y: number, w: number, c = '#64656d') => shape(p, x, y, w, 9, 4, c)
  const caption = (s: string, x: number, y: number, ink = '#15171c') =>
    type(p, s, x, y, 23, ink, 500, 'IBM Plex Mono')
  const pulse = (x: number, y: number, colour = col) => {
    glow(p, x, y, 36, colour, 0.75)
    shape(p, x - 5, y - 5, 10, 10, 5, '#18191c')
  }
  const phone = (x: number, slide: number) => {
    p.save()
    p.translate(x, 0)
    box(0, 0, 164, 218)
    shape(p, -27, -96, 54, 6, 3, '#171717')
    for (let j = 0; j < 3; j++) line(-61, -66 + j * 21, 123 - j * 16)
    p.save()
    p.beginPath()
    p.rect(-81, -85, 162, 190)
    p.clip()
    const pos = 91 * (1 - slide)
    shape(p, -53 + pos, 27, 106, 46, 12, col)
    caption('Save', pos, 50, foreground(col))
    p.restore()
    p.restore()
  }
  if (scene === 'phone' || scene === 'capture') {
    const capture = scene === 'capture'
    phone(-153, 0)
    if (capture) {
      p.strokeStyle = col
      p.lineWidth = 3
      p.setLineDash([8, 6])
      p.strokeRect(-198, 8, 65 + 78 * reveal(0.05), 83)
      p.setLineDash([])
      line(-40, -4, 127, '#3a4161')
      pulse(-36 + 118 * reveal(0.32, 0.44), 0)
      tile('flow', 172, 0, 133)
    } else {
      tile('mouse', 153, 0, 124)
      for (let i = 0; i < 18; i++) {
        const h = 10 + reveal(0.3) * Math.abs(Math.sin(3 * seconds + i * 0.6)) * 65
        shape(p, 70 - i * 7, -h / 2, 3, h, 2, col)
      }
      pulse(153, -15)
    }
  } else if (scene === 'fix') {
    phone(0, reveal(0.3, 0.42))
  } else if (scene === 'select' || scene === 'prompt' || scene === 'reply') {
    const out = scene === 'reply',
      prompt = scene === 'prompt'
    tile(out ? 'reply' : prompt ? 'codex' : 'flow', -286, 0, 120)
    box(59, 0, 454, 196)
    const label = out ? 'Save' : 'Save these changes'
    line(-133, -61, 212)
    line(-133, -36, 333)
    const n = reveal(0.13, 0.55)
    shape(p, -137, 1, (out ? 124 : 299) * n + 1, 55, 9, out ? colours.lemon : col + '4a')
    caption(label, out ? -75 : 11, 29, out ? '#080808' : '#191d21')
    if (!out) shape(p, -137 + 299 * n, 2, 3, 53, 1, col)
    if (prompt || out) caption(out ? '✓' : '→', 238, 28, col)
  } else if (scene === 'macs' || scene === 'evidence') {
    for (const side of [-1, 1]) {
      const x = side * 175
      box(x, -7, 259, 164)
      shape(p, x - 151, 76, 302, 9, 5, '#141414')
      if (scene === 'macs') {
        line(x - 99, -54, 175)
        line(x - 99, -27, 113)
        if (side === -1 || t < 0.33) shape(p, x - 81, 5, 162, 42, 9, col)
        else caption('?', x, 26, '#a53142')
      } else {
        caption(side === 1 ? 'Tests passed' : 'Bug visible', x, -10, side === 1 ? '#007656' : '#a93341')
        line(x - 85, 24, 1 + 170 * reveal(side === 1 ? 0.28 : 0.1), side === 1 ? '#007656' : '#a93341')
      }
    }
    pulse(-32 + 64 * (0.5 + Math.sin(t * 7) * 0.5), -9)
  } else if (scene === 'buttons') {
    tile('mouse', -168, 0, 129)
    box(86, 0, 215, 232)
    for (let i = 1; i <= 12; i++) {
      const x = 86 + (((i - 1) % 3) - 1) * 61,
        y = (Math.floor((i - 1) / 3) - 1.5) * 51
      const active = i === (t < 0.48 ? 5 : 8)
      if (active) glow(p, x, y, 72, col, 0.5)
      shape(p, x - 26, y - 21, 52, 42, 10, active ? col : '#f1f2f6', i === 5 || i === 8 ? col : '#393939')
      caption(String(i), x, y, active ? foreground(col) : '#080808')
    }
  } else if (scene === 'diff') {
    box(0, 0, 478, 212)
    p.save()
    p.beginPath()
    p.rect(-220, -90, 440, 180)
    p.clip()
    for (let i = 0; i < 11; i++) {
      const y = i * 34 - 100 - reveal(0.06, 0.85) * 117,
        changed = i === 4 || i === 5
      const ink = changed ? (i === 4 ? '#c8284c' : '#008065') : '#595e64'
      if (changed) shape(p, -209, y - 10, 420, 30, 7, ink + '19')
      caption(i === 4 ? '−' : i === 5 ? '+' : '·', -183, y + 5, ink)
      line(-145, y, 237 + Math.sin(i * 2.88) * 80, ink)
    }
    p.restore()
  } else if (scene === 'staged') {
    box(3, 0, 388, 162)
    caption('Staged', 3, -38)
    shape(p, -155, 0, 314, 55, 12, colours.lemon, '#111111')
    caption('Layout', 3, 28, '#080808')
    if (t > 0.25) caption('✓', -113, 28, '#080808')
  } else if (scene === 'bass' || scene === 'note' || scene === 'batch') {
    tile(scene === 'note' ? 'dj' : 'codex', -249, 0, 126)
    if (scene === 'note') {
      box(86, 0, 425, 176)
      caption('Bass', -49, -34)
      caption('Vocal', -49, 34)
      for (const i of [-1, 1]) {
        line(30, 31 * i - 5, 222)
        const x = 135 - i * 86 * reveal(i < 0 ? 0.14 : 0.41)
        pulse(x, 31 * i)
        shape(p, x - 7, 31 * i - 15, 14, 30, 6, col)
      }
    } else if (scene === 'batch') {
      for (let i = 0; i < 3; i++) {
        const y = (i - 1) * 72
        box(76 + 60 * (1 - reveal(i * 0.18)), y, 418, 57)
        caption('▶', -69, y, col)
        line(-26, y - 5, 176 + 36 * i, t > i * 0.18 ? col : undefined)
      }
    } else {
      for (let i = 0; i < 65; i++) {
        const h =
          9 + Math.sin(i * 0.29 + seconds * 1.6) ** 2 * (18 + Math.cos(i * 0.6 - seconds * 5) ** 2 * 116)
        shape(p, i * 7 - 146, -h / 2, 4, h, 2, i < 65 * t ? col : '#394054')
      }
      pulse(-146 + 455 * t, 87)
    }
  } else return false
  return true
}
