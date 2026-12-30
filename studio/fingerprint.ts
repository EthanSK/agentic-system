// Scenes, scripts, app identities and voice takes feed one reproducible film manifest. — GPT-6.3 Astra
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { fonts } from './typeface.ts'
import { apps, foreground } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
import artwork from '../src/artwork.json' with { type: 'json' }
import type { Story } from '../src/stories.ts'
export const take = (text: string) =>
  'audio/' + createHash('sha256').update(text).digest('hex').slice(0, 16) + '.mp3'

// The films show the projects’ own icons, so a new icon needs a new render.
const art: Partial<Record<AppId, { icon?: { file: string; sha256: string } }>> = artwork
export function appIcon(id: AppId) {
  const icon = art[id]?.icon
  if (!icon) throw Error('Import an icon for ' + apps[id].name + ' before filming it')
  return { file: 'docs/' + icon.file, sha256: icon.sha256 }
}
export function fingerprint(story: Story) {
  const h = createHash('sha256').update(story.id)
  if (story.id === 'overview') h.update(readFileSync('studio/overview.ts'))
  for (const file of [
    'studio/render.ts',
    'studio/capture.ts',
    'studio/storyboard.ts',
    'studio/demo.html',
    'studio/screen.ts',
    'studio/scenes.ts',
    'studio/typeface.ts',
    'studio/wash.ts',
    'src/palette.json',
  ])
    h.update(readFileSync(file))
  for (const [pkg, file] of fonts) h.update(readFileSync(`node_modules/${pkg}/files/${file}.woff2`))
  for (const { app, title, text, scene } of story.steps) {
    const { name, color } = apps[app]
    h.update(
      JSON.stringify({
        scene,
        name,
        color,
        foreground: foreground(color),
        icon: appIcon(app).sha256,
        title,
        text,
      }),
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
