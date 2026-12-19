// Scenes, scripts, app identities and voice takes feed one reproducible film manifest. — GPT-6.3 Astra
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fonts } from './typeface.ts'
import { apps, foreground } from '../src/apps.ts'
import type { Story } from '../src/stories.ts'
export const take = (text: string) =>
  'audio/' + createHash('sha256').update(text).digest('hex').slice(0, 16) + '.mp3'
export function fingerprint(story: Story) {
  const h = createHash('sha256').update(story.title)
  for (const file of [
    'studio/render.ts',
    'studio/art.ts',
    'studio/typeface.ts',
    'studio/scenes.ts',
    'studio/wash.ts',
    'src/palette.json',
  ])
    h.update(readFileSync(file))
  for (const [pkg, file] of fonts) h.update(readFileSync(`node_modules/${pkg}/files/${file}.woff2`))
  for (const { app, title, text, example, scene } of story.steps) {
    const { name, icon, color } = apps[app]
    h.update(
      JSON.stringify({ scene, name, color, foreground: foreground(color), icon, title, text, example }),
    ).update(readFileSync(take(text)))
  }
  return h.digest('hex')
}

// The crunch reuses the sculpture materials and geometry. — GPT-6.3 Astra
export function crunchHash() {
  const digest = createHash('sha256')
  for (const file of [
    'studio/assembly.py',
    'src/palette.json',
    'studio/crunch.py',
    'studio/turntable.py',
    'studio/sculpture.json',
    'docs/media/paint.webp',
    'src/crunch.json',
    'studio/poses.ts',
    'docs/media/crunch.webp',
  ])
    digest.update(readFileSync(file))
  return digest.digest('hex')
}
