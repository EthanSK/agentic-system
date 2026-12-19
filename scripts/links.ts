// Run node scripts/links.ts <ethan-setup revision> to refresh the imported project URLs. — GPT-6.3 Astra
import { writeFileSync } from 'node:fs'
import { apps } from '../src/apps.ts'
const revision = process.argv[2]
if (!/^[a-f0-9]{40}$/.test(revision)) throw Error('Use an exact commit of EthanSK/ethan-setup')
const response = await fetch(
  'https://raw.githubusercontent.com/EthanSK/ethan-setup/' + revision + '/docs/project-websites.json',
)
if (!response.ok) throw Error('Could not read the public directory')
const registry: Record<string, string> = await response.json()
const urls: Record<string, string> = {}
for (const { link } of Object.values(apps)) {
  const slug = link.replace(/^repo:/, '')
  const target =
    registry['EthanSK/' + slug] ??
    (link.startsWith('https:')
      ? link
      : link.startsWith('repo:')
        ? 'https://github.com/EthanSK/' + slug
        : 'https://ethansk.github.io/' + slug + '/')
  if (new URL(target).protocol !== 'https:') throw Error(slug)
  urls[link] = target
}
writeFileSync('src/links.json', JSON.stringify({ revision, urls }, null, 2) + '\n')
