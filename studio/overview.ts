// The opening film follows one selection from mouse to agent, then shows two other ways in.
// Use the same font, paper, app artwork and chapter timings as the detailed demonstrations.
import { apps, colours } from '../src/apps.ts'
import { frame, ramp, glide, settle } from './storyboard.ts'
import type { Stage } from './screen.ts'
import type { Film } from './scenes.ts'

type Tool = 'mouse' | 'flow' | 'codex' | 'hey' | 'wand'
const ink = '#090909'
const { rose, lemon, aqua, lilac, violet } = colours

export function overview({ get, at, start, total }: Stage): Film {
  const surface = get<HTMLCanvasElement>('#overview-art')
  surface.width = frame.width * frame.density
  surface.height = frame.height * frame.density
  const brush = surface.getContext('2d', { alpha: false })!
  const mouse = get('#overview-mouse')
  const key = get('.speech-key')
  const paper = get<HTMLImageElement>('#overview-paint')
  const pictures = new Map(
    Array.from(document.querySelectorAll<HTMLImageElement>('#tags img'), (el) => [
      el.parentElement!.dataset.app,
      el,
    ]),
  )
  const choose = start('dictate'),
    edit = start('edit'),
    call = start('talk'),
    wand = start('point')
  const press = at('press', 'one button')
  const shot = at('dictate', 'screenshot')
  const send = at('dictate', 'Agent Flow')
  const grow = at('edit', 'heading')
  const check = at('edit', 'test the change')
  const connect = at('talk', 'Hey Mac')
  const away = at('point', 'point, scroll')

  const box = (x: number, y: number, w: number, h: number, color: string, edge = 0) => {
    brush.fillStyle = color
    brush.fillRect(x, y, w, h)
    if (edge) {
      brush.strokeStyle = ink
      brush.lineWidth = edge
      brush.strokeRect(x, y, w, h)
    }
  }
  // Opaque painted faces use the film set’s mottled paper. Keep lettering sharp on top.
  function paint(x: number, y: number, w: number, h: number, color: string) {
    box(x, y, w, h, color)
    brush.save()
    brush.globalCompositeOperation = 'overlay'
    brush.drawImage(paper, x, y, w, h)
    brush.restore()
  }
  function label(
    words: string,
    x: number,
    y: number,
    size: number,
    width: number,
    face: 'Display' | 'Michroma' | 'Plex' = 'Display',
    color = ink,
    align: CanvasTextAlign = 'left',
  ) {
    brush.fillStyle = color
    brush.font = (face === 'Display' ? '700 ' : face === 'Plex' ? '500 ' : '400 ') + size + 'px ' + face
    brush.textAlign = align
    brush.textBaseline = 'middle'
    brush.fillText(words, x, y, width)
  }
  function stroke(points: number[], weight = 5, color = ink) {
    brush.beginPath()
    brush.moveTo(points[0], points[1])
    for (let i = 2; i < points.length; i += 2) brush.lineTo(points[i], points[i + 1])
    brush.lineWidth = weight
    brush.strokeStyle = color
    brush.stroke()
  }
  function app(id: Tool, x: number, y: number, size: number) {
    brush.drawImage(pictures.get(id)!, x - size / 2, y - size / 2, size, size)
  }
  function cursor(x: number, y: number, scale = 1) {
    brush.save()
    brush.translate(x, y)
    brush.scale(scale, scale)
    const arrow = new Path2D('M0 0V76L20 57L34 89L52 81L38 51H69Z')
    brush.strokeStyle = 'white'
    brush.lineWidth = 8
    brush.stroke(arrow)
    brush.fillStyle = ink
    brush.fill(arrow)
    brush.restore()
  }
  function wave(x: number, y: number, w: number, h: number, t: number, color: string) {
    for (let i = 0; i < 31; i++) {
      const volume = Math.sin(i * 1.1 - t * 5) * Math.cos(i * 0.19 + t * 3)
      const height = 8 + Math.abs(volume) * h * Math.sin((Math.PI * i) / 30)
      box(x + (w * i) / 31, y - height / 2, w / 49, height, color)
    }
  }
  function headline(a: string, b: string, x: number, y: number, width: number, color: string) {
    label(a, x, y, 79, width)
    paint(x - 4, y + 43, width + 16, 92, color)
    label(b, x + 4, y + 92, 79, width)
  }
  function link(x: number, end: number, y: number, p: number, color: string) {
    const here = x + (end - x) * p
    stroke([x, y, end, y], 5)
    box(here - 13, y - 13, 26, 26, color, 4)
  }
  function plate(id: Tool, n: number) {
    app(id, 75, 69, 64)
    label(apps[id].name, 124, 72, 31, 570)
    label('0' + n + ' / 05', 1225, 71, 25, 148, 'Plex', ink, 'right')
    box(48, 119, 1184, 5, ink)
  }
  // The pointer stays on the subject while the top mouse button starts the recording.
  function opening(t: number) {
    plate('mouse', 1)
    const enter = settle(ramp(t, 0.08, 0.84)),
      on = glide(ramp(t, press, 0.38))
    headline('POINT AT', 'YOUR SCREEN', 55, 250, 548, lemon)
    const speak = settle(ramp(t, at('press', 'tell your') - 0.48, 0.58))
    brush.save()
    brush.globalAlpha = speak
    label('Say what you want.', 55, 478 - 24 * speak, 32, 540, 'Michroma')
    if (on < 1) wave(64, 554, 421, (1 - on) * 93, t, violet)
    brush.restore()
    const dx = 140 * (1 - enter)
    mouse.style.transform = 'translateX(' + dx + 'px) scale(0.99)'
    key.classList.toggle('down', t >= press && t < press + 0.52)
    cursor(666 - 165 * enter, 484 - 130 * enter, 0.86)
    if (on > 0) {
      brush.save()
      brush.globalAlpha = on
      box(675, 563, 505, 78, ink)
      app('flow', 716, 602, 60)
      label(apps.flow.name, 762, 604, 26, 215, 'Display', 'white')
      wave(987, 602, 171, 51, t, aqua)
      brush.restore()
    }
  }
  function selection(t: number) {
    const received = t >= edit
    plate(received ? 'codex' : 'flow', received ? 3 : 2)
    const drag = glide(ramp(t, choose + 0.38, 1.12))
    const moved = glide(ramp(t, send, 0.75)),
      scale = glide(ramp(t, grow, 0.76))
    const add = glide(ramp(t, shot - 0.36, 0.48)) * (1 - moved)
    const size = 46 + scale * 37
    // The selection and the quoted words travel together. Keep the page in view for the result.
    box(66, 190, 1166, 278, ink)
    box(50, 172, 1166, 278, '#ffffff', 5)
    paint(53, 175, 1160, 48, aqua)
    box(50, 222, 1166, 4, ink)
    for (let i = 0; i < 3; i++) box(75 + i * 27, 191, 15, 15, ink)
    const picked = 1 - glide(ramp(t, grow - 0.5, 0.5))
    if (picked) paint(105, 269, 507 * drag, 70 * picked, lemon)
    label('AGENTIC SYSTEM', 114, 307, size, 490 + 486 * scale)
    for (let i = 0; i < 2; i++) box(114, 390 + i * 20, 768 - i * 278, 7, '#b5b5b5')
    if (add) {
      brush.save()
      brush.globalAlpha = add
      for (const x of [90, 634])
        for (const y of [250, 361])
          stroke([x + (x === 90 ? 25 : -25), y, x, y, x, y + (y === 250 ? 25 : -25)], 6, violet)
      brush.restore()
    }
    const done = glide(ramp(t, check - 0.45, 0.6))
    if (done < 1) {
      box(50, 512 + done * 200, 1180, 108, ink)
      wave(74, 565 + done * 200, 152, 73, t, rose)
      label('“Make this bigger”', 253, 568 + done * 200, 31, 416, 'Michroma', 'white')
      if (moved > 0) {
        const y = 533 - (1 - moved) * 249 + done * 200
        const x = 711 - 606 * (1 - moved)
        paint(x, y, 493, 66, lemon)
        label('AGENTIC SYSTEM', x + 18, y + 36, 37, 457)
      }
    }
    if (done) {
      const y = 564 + (1 - done) * 172
      box(51, y - 45, 490, 90, ink)
      stroke([82, y, 97, y + 15, 124, y - 17], 8, aqua)
      label('Tests passed', 155, y + 2, 34, 356, 'Display', 'white')
      label('Review changes', 650, y + 2, 32, 470, 'Michroma')
      stroke([1124, y, 1196, y, 1171, y - 22, 1196, y, 1171, y + 22], 6)
    }
    cursor(107 + 496 * drag + 454 * scale, 323 + 25 * drag + 237 * done, 0.73)
  }
  function conversation(t: number) {
    plate('hey', 4)
    const p = glide(ramp(t, connect - 0.14, 1.04))
    label('TALK IT THROUGH', 52, 225, 83, 1175)
    paint(51, 310, 1176, 283, lemon)
    app('hey', 216, 450, 186)
    link(312, 967, 450, p, lilac)
    app('codex', 1060, 450, 187)
    box(449, 393, 381, 114, ink)
    wave(470, 450, 344, 95, t, p > 0.5 ? aqua : 'white')
    label(p > 0.5 ? 'Codex Voice' : 'Start a call', 640, 552, 25, 480, 'Michroma', ink, 'center')
  }
  function remote(t: number) {
    plate('wand', 5)
    const p = glide(ramp(t, away - 0.35, 0.84)),
      back = glide(ramp(t, away + 1.24, 0.85))
    headline('ACROSS', 'THE ROOM', 56, 238, 515, lilac)
    const x = 820 + p * 229 - 198 * back,
      y = 236 + 75 * p - 23 * back
    box(705, 183, 504, 303, ink)
    box(718, 196, 478, 277, 'white')
    brush.save()
    brush.beginPath()
    brush.rect(718, 196, 478, 277)
    brush.clip()
    const offset = glide(ramp(t, away + 0.46, 0.83)) * 122
    for (let i = 0; i < 4; i++) {
      paint(745, 219 + i * 121 - offset, 414, 62, [lemon, aqua, rose, lilac][i])
      box(745, 296 + i * 121 - offset, 264, 7, ink)
    }
    brush.restore()
    box(941, 485, 31, 32, ink)
    box(879, 516, 155, 8, ink)
    stroke([566, 455, x, y], 4, violet)
    cursor(x, y, 0.64)
    brush.save()
    brush.translate(442, 548)
    brush.rotate(0.2 + 0.26 * p - 0.18 * back)
    app('wand', 0, 0, 320)
    brush.restore()
    if (back) {
      box(714, 553, 486, 87, ink)
      app('flow', 764, 596, 62)
      label(apps.flow.name, 813, 598, 29, 214, 'Display', 'white')
      wave(1043, 597, 143, 63, t, aqua)
    }
    // Finish on the four controls together, with the same names that open the app directory.
    const end = glide(ramp(t, total - 2.48, 0.47))
    if (!end) return
    brush.save()
    brush.translate(0, frame.height * (1 - end))
    box(0, 0, frame.width, frame.height, 'white')
    paint(0, 0, 1280, 56, aqua)
    label('AGENTIC SYSTEM', 640, 203, 91, 1150, 'Display', ink, 'center')
    link(188, 1090, 403, ramp(t, total - 2, 1.4), rose)
    const tools: Tool[] = ['flow', 'mouse', 'hey', 'wand']
    tools.forEach((id, i) => {
      const x = 185 + i * 302
      box(x - 87, 318, 174, 170, 'white')
      app(id, x, 403, 163)
      label(apps[id].name, x, 549, 28, 275, 'Display', ink, 'center')
    })
    paint(0, 664, 1280, 56, lilac)
    brush.restore()
  }
  return {
    poster: press + 0.7,
    draw(t) {
      brush.setTransform(frame.density, 0, 0, frame.density, 0, 0)
      box(0, 0, frame.width, frame.height, 'white')
      mouse.hidden = t >= choose
      if (t < choose) opening(t)
      else if (t < call) selection(t)
      else if (t < wand) conversation(t)
      else remote(t)
    },
  }
}
