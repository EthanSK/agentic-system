// Pack a single transparent sheet so a click can play any pose forwards or backwards. — GPT-6.3 Astra
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { spawnSync } from 'node:child_process'
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { crunchHash } from './fingerprint.ts'

import layout from '../src/crunch.json' with { type: 'json' }

const { columns, rows } = layout
const frames = mkdtempSync(join(tmpdir(), 'future-'))
try {
  const result = spawnSync(
    process.env.BLENDER || 'blender',
    [
      '--background',
      '--factory-startup',
      '--threads',
      '6',
      '--python-exit-code',
      '1',
      '--python',
      'studio/crunch.py',
      '--',
      frames,
    ],
    { stdio: 'inherit' },
  )
  if (result.error || result.status !== 0) throw result.error || new Error('Blender render failed')
  const images = await Promise.all(
    Array.from({ length: columns * rows }, (_, i) => loadImage(join(frames, i + '.png'))),
  )
  const side = images[0].width
  const sheet = createCanvas(columns * side, rows * side),
    p = sheet.getContext('2d')
  for (const [i, img] of images.entries()) {
    if (img.width !== side || img.height !== side) throw Error('Mismatched frame size')
    p.drawImage(img, (i % columns) * side, Math.floor(i / columns) * side)
  }
  writeFileSync('docs/media/crunch.webp', sheet.toBuffer('image/webp', 85))
  const paint = await loadImage(join(frames, 'paint.png'))
  const texture = createCanvas(paint.width, paint.height)
  texture.getContext('2d').drawImage(paint, 0, 0)
  writeFileSync('docs/media/paint.webp', texture.toBuffer('image/webp', 95))
  copyFileSync(join(frames, 'sculpture.json'), 'studio/sculpture.json')
  writeFileSync('studio/crunch.sha256', crunchHash() + '\n')
} finally {
  rmSync(frames, { recursive: true, force: true })
}
