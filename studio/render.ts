// npm run films captures the demonstrations and mixes in the existing voice takes. It never calls a speech API.
//   npm run films                         render every film
//   npm run films -- overview             render one film
//   npm run films -- overview --stills    write a contact sheet to .tmp/films/ and leave the published files alone
import { spawn, execFileSync } from 'node:child_process'
import { once } from 'node:events'
import { existsSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { stories } from '../src/stories.ts'
import type { Story } from '../src/stories.ts'
import { openSet } from './capture.ts'
import { fingerprint, take } from './fingerprint.ts'
import { captions, frame, plan } from './storyboard.ts'

const media = 'docs/media/',
  drafts = (process.env.AGENT_SCRATCH_DIR || '.tmp') + '/films/'
const args = process.argv.slice(2)
const stills = args.includes('--stills')
const only = args.find((arg) => !arg.startsWith('--'))
const selected = stories.filter((s) => s.film && (!only || only === s.id))
if (!selected.length) throw Error('No film called ' + only)

function seconds(text: string) {
  const file = take(text)
  // A contact sheet can be checked before the voice takes exist.
  if (stills && !existsSync(file)) return text.length / 15
  return Number(
    execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file], {
      encoding: 'utf8',
    }),
  )
}

mkdirSync(drafts, { recursive: true })
// Capture only when the script, takes and browser demo stay in sync for the entire render.
const sources = new Map(selected.map((story) => [story.id, stills ? '' : fingerprint(story)]))
const set = await openSet()
try {
  for (const story of selected) await (stills ? contactSheet(story) : render(story))
} finally {
  await set.close()
}

async function render(story: Story) {
  const { beats, total } = plan(
    story,
    story.steps.map((s) => seconds(s.text)),
  )
  const poster = await set.load(story, beats, total)
  const frames = Math.round(total * frame.rate),
    posterFrame = Math.min(frames - 1, Math.max(0, Math.round(poster * frame.rate)))
  console.log('Rendering', story.id, total.toFixed(2), 'seconds,', frames, 'frames')
  const audio =
    beats.map((b, i) => `[${i + 1}:a]adelay=${Math.round(b.speech * 1000)}:all=1[a${i}]`).join(';') +
    ';' +
    beats.map((_, i) => `[a${i}]`).join('') +
    `amix=inputs=${beats.length}:normalize=0,apad=whole_dur=${total}[mix]`
  const draft = drafts + story.id + '.mp4'
  const encoder = spawn(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel',
      'error',
      '-y',
      '-f',
      'image2pipe',
      '-c:v',
      'png',
      '-framerate',
      String(frame.rate),
      '-i',
      'pipe:0',
      ...story.steps.flatMap((s) => ['-i', take(s.text)]),
      '-filter_complex',
      // Convert with the HD matrix so the palette matches the page around the player.
      '[0:v]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[picture];' + audio,
      '-map',
      '[picture]',
      '-map',
      '[mix]',
      '-c:v',
      'libx264',
      '-preset',
      'slow',
      '-crf',
      '20',
      '-threads',
      '3',
      '-colorspace',
      'bt709',
      '-color_primaries',
      'bt709',
      '-color_trc',
      'bt709',
      '-color_range',
      'tv',
      // Chapter links land on a keyframe.
      '-force_key_frames',
      beats.map((b) => b.start.toFixed(3)).join(','),
      '-c:a',
      'aac',
      '-b:a',
      '144k',
      '-movflags',
      '+faststart',
      '-t',
      String(total),
      draft,
    ],
    { stdio: ['pipe', 'inherit', 'inherit'] },
  )
  const done = once(encoder, 'close')
  let cover: Buffer | undefined
  for (let i = 0; i < frames; i++) {
    const image = await set.shoot(i / frame.rate)
    if (i === posterFrame) cover = image
    if (!encoder.stdin.write(image)) await once(encoder.stdin, 'drain')
    if (i % (frame.rate * 5) === 0) console.log(' ', story.id, i, 'of', frames)
  }
  encoder.stdin.end()
  const [code] = await done
  if (code !== 0) throw Error('FFmpeg exited ' + code)

  if (fingerprint(story) !== sources.get(story.id)) throw Error('Inputs changed while filming ' + story.id)
  // Replace the published files together once the whole film has encoded.
  const small = createCanvas(frame.width, frame.height)
  small.getContext('2d').drawImage(await loadImage(cover!), 0, 0, frame.width, frame.height)
  renameSync(draft, media + story.id + '.mp4')
  writeFileSync(media + story.id + '.webp', small.toBuffer('image/webp', 92))
  const cues = beats
    .flatMap(captions)
    .map(({ from, until, text }) => timestamp(from) + ' --> ' + timestamp(until) + '\n' + text)
  writeFileSync(media + story.id + '.vtt', 'WEBVTT\n\n' + cues.join('\n\n') + '\n')
  writeFileSync(
    'studio/' + story.id + '.json',
    JSON.stringify(
      { duration: total, starts: beats.map((b) => b.start), fingerprint: sources.get(story.id) },
      null,
      2,
    ) + '\n',
  )
  console.log('Finished', story.id)
}

// Forty moments on one sheet, plus the poster frame at full size.
async function contactSheet(story: Story) {
  const { beats, total } = plan(
    story,
    story.steps.map((s) => seconds(s.text)),
  )
  const poster = await set.load(story, beats, total)
  const columns = 5,
    count = 40,
    width = 512,
    height = 288
  const sheet = createCanvas(columns * width, Math.ceil(count / columns) * height),
    p = sheet.getContext('2d')
  p.font = '500 19px "IBM Plex Mono", monospace'
  for (let i = 0; i < count; i++) {
    const t = ((i + 0.5) / count) * total
    const x = (i % columns) * width,
      y = Math.floor(i / columns) * height
    p.drawImage(await loadImage(await set.shoot(t)), x, y, width - 4, height - 4)
    p.fillStyle = '#ffffff'
    p.fillRect(x + width - 76, y + height - 36, 72, 32)
    p.fillStyle = '#090909'
    p.fillText(t.toFixed(1), x + width - 66, y + height - 13)
  }
  writeFileSync(drafts + story.id + '-sheet.png', sheet.toBuffer('image/png'))
  writeFileSync(drafts + story.id + '-poster.png', await set.shoot(poster))
  console.log('Wrote', drafts + story.id + '-sheet.png and', story.id + '-poster.png')
}

function timestamp(t: number) {
  return new Date(t * 1000).toISOString().slice(11, 23)
}
