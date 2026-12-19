// npm run films renders the storyboard and existing voice takes locally, with no speech API calls. — GPT-6.3 Astra
import { createCanvas } from '@napi-rs/canvas'
import type { SKRSContext2D as Pen } from '@napi-rs/canvas'
import { spawn, execFileSync } from 'node:child_process'
import { fingerprint, take } from './fingerprint.ts'
import { illustrate } from './scenes.ts'
import { once } from 'node:events'
import { writeFileSync } from 'node:fs'
import { apps, appIds } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
import { stories } from '../src/stories.ts'
import type { Story, Step } from '../src/stories.ts'
import { ink, paint, scrap, sparkle, stroke } from './paint.ts'
import { drawIcon, glow, shape, type } from './art.ts'

const fps = 24,
  width = 1280,
  height = 720,
  media = 'docs/media/'
const icons = new Map(await Promise.all(appIds.map(async (id) => [id, await drawIcon(id)] as const)))
const board = createCanvas(width, height),
  p = board.getContext('2d')
for (const story of stories.filter((s) => s.film && (!process.argv[2] || process.argv[2] === s.id)))
  await render(story)

async function render(story: Story) {
  let total = 0
  const chapters = story.steps.map((step, i) => {
    const file = take(step.text)
    const seconds = Number(
      execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
        encoding: 'utf8',
      }),
    )
    const start = total,
      speech = start + (i === 0 ? 0.78 : 0.42),
      end = speech + seconds
    total = Math.ceil((end + (i === story.steps.length - 1 ? 1.1 : 0.36)) * fps) / fps
    return { file, step, start, speech, end, duration: total - start }
  })
  const path = media + story.id
  console.log('Rendering', story.id, total, 'seconds')
  const filter =
    chapters
      .map((c, i) => '[' + (i + 1) + ':a]adelay=' + Math.round(c.speech * 1000) + ':all=1[a' + i + ']')
      .join(';') +
    ';' +
    chapters.map((_, i) => '[a' + i + ']').join('') +
    'amix=inputs=' +
    chapters.length +
    ':normalize=0,apad=whole_dur=' +
    total +
    '[mix]'
  const proc = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'rawvideo',
      '-pix_fmt',
      'rgba',
      '-s',
      '1280x720',
      '-framerate',
      String(fps),
      '-i',
      'pipe:0',
      ...chapters.flatMap((c) => ['-i', c.file]),
      '-filter_complex',
      filter,
      '-map',
      '0:v',
      '-map',
      '[mix]',
      '-c:v',
      'libx264',
      '-preset',
      'veryfast',
      '-crf',
      '19',
      '-threads',
      '3',
      '-pix_fmt',
      'yuv420p',
      '-c:a',
      'aac',
      '-b:a',
      '144k',
      '-movflags',
      '+faststart',
      '-t',
      String(total),
      path + '.mp4',
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(proc, 'close')
  const cues: string[] = []
  for (const [index, c] of chapters.entries()) {
    const plate = background(c.step.app)
    const frameCount = Math.round(c.duration * fps)
    for (let frame = 0; frame < frameCount; frame++) {
      const t = frame / frameCount,
        fade = Math.min(1, (frame + 1) / 9, (frameCount - frame) / 8)
      p.drawImage(plate, 0, 0)
      p.save()
      p.globalAlpha = fade
      p.translate(0, 12 * (1 - fade))
      scene(c.step, t, frame / fps)
      p.restore()
      footer(story, index, t)
      if (index === 0 && frame === Math.round(frameCount * 0.61))
        writeFileSync(path + '.webp', board.toBuffer('image/webp', 92))
      if (!proc.stdin.write(Buffer.from(board.data()))) await once(proc.stdin, 'drain')
    }
    const words = c.step.text.split(' '),
      parts: string[] = []
    // Keep the last caption readable even when the sentence is just over one line. — GPT-6.3 Astra
    const count = Math.max(1, Math.ceil(c.step.text.length / 56))
    while (words.length) {
      const target = words.join(' ').length / (count - parts.length)
      let phrase = words.shift()!
      while (
        words.length &&
        (parts.length === count - 1 ||
          (phrase.length + words[0].length / 2 < target &&
            !(/[.!?]$/.test(phrase) && phrase.length > target * 0.78)))
      ) {
        phrase += ' ' + words.shift()
      }
      parts.push(phrase)
    }
    let pos = 0
    for (const part of parts) {
      const at = c.speech + ((c.end - c.speech) * pos) / (c.step.text.length + 1)
      pos += part.length + 1
      cues.push(
        timestamp(at) +
          ' --> ' +
          timestamp(c.speech + ((c.end - c.speech) * pos) / (c.step.text.length + 1)) +
          '\n' +
          part,
      )
    }
  }
  proc.stdin.end()
  const [code] = await done
  if (code !== 0) throw Error('FFmpeg exited ' + code)
  writeFileSync(path + '.vtt', 'WEBVTT\n\n' + cues.join('\n\n') + '\n')
  writeFileSync(
    'studio/' + story.id + '.json',
    JSON.stringify(
      { duration: total, starts: chapters.map((c) => c.start), fingerprint: fingerprint(story) },
      null,
      2,
    ) + '\n',
  )
  console.log('Finished', story.id)
}

function scene(step: Step, t: number, seconds: number) {
  const app = apps[step.app],
    col = app.color
  const label = app.name.toUpperCase()
  const w = label.length * 14 + 40
  scrap(p, 640 - w / 2, 77, w, 47, col)
  type(p, label, 640, 100, 22, ink, 500, 'IBM Plex Mono')
  type(p, step.title, 640, 168, 55, '#15171c', 750)
  p.save()
  p.translate(640, 329)
  if (illustrate(step.scene, p, t, seconds, col, tile)) {
    // The action above and the shared footer use the same clock. — GPT-6.3 Astra
  } else if (step.scene === 'record') {
    p.save()
    p.translate(-130, 0)
    p.rotate(seconds * 1.14)
    for (let i = 101; i > 28; i -= 3)
      circle(p, 0, 0, i, i === 101 ? '#11132d' : '#0e1222', i % 2 ? '#3b3658' : '#22283f')
    circle(p, 0, 0, 37, col)
    circle(p, 0, 0, 8, '#080917')
    circle(p, -12, -61, 5, '#ccddff')
    p.restore()
    for (let i = 0; i < 3; i++) {
      const current = t > 0.48 && i === 0
      shape(p, 37, i * 61 - 83, 183, 50, 15, current ? col : '#f6f5f0', col + '70')
      type(p, ['Keep', 'Pass', 'Later'][i], 128, i * 61 - 58, 23, ink)
    }
  } else if (step.scene === 'list') {
    for (let i = 0; i < 3; i++) {
      const highlight = t > 0.33 && i === 0
      const y = i * 63 - 89
      shape(p, -224, y, 448, 53, 13, highlight ? '#9de9d1' : '#ffffff', highlight ? '#267864' : '#31343b')
      shape(p, -205, y + 14, 25, 25, 6, highlight ? '#ffffff' : '#d9d9d9')
      if (highlight) check(-201, y + 21, '#0b2421')
      type(p, ['Layout', 'Colour', 'Notes'][i], -96, y + 26, 21, '#14161b', 600)
      for (let j = 0; j < 3; j++)
        shape(
          p,
          24,
          y + 13 + 11 * j,
          [147, 109, 164][j] + Math.sin(t * 3) * 10,
          4,
          2,
          highlight ? '#007858' : '#52535b',
        )
    }
  } else if (step.scene === 'link') {
    const next = step.app
    p.setLineDash([5, 8])
    p.strokeStyle = '#464755'
    p.lineWidth = 2
    p.beginPath()
    p.moveTo(-146, 0)
    p.lineTo(146, 0)
    p.stroke()
    p.setLineDash([])
    tile('codex', -213, 0, 128)
    tile(next, 213, 0, 128)
    const x = -130 + 260 * Math.sin(t * Math.PI)
    glow(p, x, 0, 37, col, 0.82)
    circle(p, x, 0, 7, ink)
    type(p, t > 0.5 ? 'Result' : 'Request', 0, -42, 20, ink)
  } else {
    tile(step.app, 0, 0, 134)
    for (const side of [-1, 1])
      for (let i = 0; i < 26; i++) {
        const h =
          8 +
          (0.5 + 0.5 * Math.sin(seconds * 3 + i * 0.64 + side)) *
            (0.35 + Math.abs(Math.cos(seconds * 1.7 - i * 0.25))) *
            69 *
            (1 - i / 28)
        shape(p, side * (94 + 8 * i), -h * 0.5, 4, h, 2, col)
      }
  }
  p.restore()
  type(p, step.example, 640, 492, 30, '#15171c', 580, 'Bricolage', 990)
}
function footer(story: Story, index: number, t: number) {
  type(p, story.title, 640, 43, 19, '#34343c', 540, 'Inter')
  const w = 212,
    start = 640 - ((story.steps.length - 1) * w) / 2
  const y = 593
  for (let i = 0; i < story.steps.length - 1; i++) {
    shape(p, start + w * i, y - 1.3, w, 2.6, 1, '#bcc2c8')
    const finish = i < index ? 1 : i === index ? t : 0
    if (finish) shape(p, start + w * i, y - 1.3, w * finish, 2.6, 1, '#15171c')
  }
  story.steps.forEach((s, i) => {
    p.save()
    p.globalAlpha = i > index ? 0.85 : 1
    const x = start + i * w
    if (i === index) stroke(p, `M${x - 13} ${y - 51} l13 8 13 -8`, 4)
    tile(s.app, x, y, i === index ? 65 : 50)
    type(p, apps[s.app].name, x, y + 57, 19, i === index ? ink : '#303239', 600, 'Inter', 196)
    p.restore()
  })
}
function background(id: AppId) {
  const canvas = createCanvas(width, height),
    b = canvas.getContext('2d')
  b.fillStyle = '#ffffff'
  b.fillRect(0, 0, width, height)
  const c = apps[id].color
  paint(
    b,
    [
      [-40, 149],
      [113, 105],
      [202, 227],
      [-40, 307],
    ],
    c,
  )
  paint(
    b,
    [
      [1087, 453],
      [1290, 386],
      [1300, 601],
      [1144, 577],
    ],
    c,
  )
  paint(
    b,
    [
      [1000, 95],
      [1068, 44],
      [1124, 154],
    ],
    '#ff8898',
  )
  paint(
    b,
    [
      [35, 472],
      [138, 422],
      [113, 519],
    ],
    '#ffdc4d',
  )
  sparkle(b, 187, 395, 20)
  sparkle(b, 213, 408, 8)
  sparkle(b, 1125, 316, 23)
  stroke(b, 'M1000 495 l14 -19 15 19 14 -19 15 19', 4)
  type(b, '{ }', 268, 96, 38, ink, 500, 'IBM Plex Mono')
  type(b, '</>', 107, 653, 28, ink, 500, 'IBM Plex Mono')
  type(b, '[ ]', 1183, 99, 26, ink, 500, 'IBM Plex Mono')
  return canvas
}
function tile(id: AppId, x: number, y: number, size: number) {
  const c = apps[id].color
  scrap(p, x - size * 0.57, y - size * 0.54, size * 1.14, size * 1.08, c, id.length % 2 === 1)
  const img = icons.get(id)
  if (img) p.drawImage(img, x - size * 0.265, y - size * 0.265, size * 0.53, size * 0.53)
}
function circle(p: Pen, x: number, y: number, r: number, fill: string, stroke?: string) {
  p.beginPath()
  p.arc(x, y, r, 0, Math.PI * 2)
  p.fillStyle = fill
  p.fill()
  if (stroke) {
    p.strokeStyle = stroke
    p.lineWidth = 1.1
    p.stroke()
  }
}
function check(x: number, y: number, c: string) {
  p.beginPath()
  p.moveTo(x, y + 6)
  p.lineTo(x + 6, y + 12)
  p.lineTo(x + 17, y)
  p.lineWidth = 3
  p.strokeStyle = c
  p.stroke()
}
function timestamp(t: number) {
  return new Date(t * 1000).toISOString().slice(11, 23)
}
