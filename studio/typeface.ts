// Vibideo uses Microgramma D Extended Bold for display type and Michroma for the interface. — GPT-6.3 Astra
import { createHash } from 'node:crypto'
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs'
import { site } from '../src/library.ts'

export const fonts = [
  ['@fontsource/michroma', 'michroma-latin-400-normal', 'Michroma', 'michroma'],
  ['@fontsource/ibm-plex-mono', 'ibm-plex-mono-latin-500-normal', 'IBM Plex Mono', 'plex'],
] as const

// Reference the existing public font on Ethan’s Pages domain. Never put it in this repository. — GPT-6.3 Astra
const hash = 'a6da3b96073e678eb1944c48f22b18d5e5a0ee9a3f1b6e047ded177437808ea7'
export const displaySource =
  new URL('assets/fonts/microgramma-bold.otf', site.setup).href + '?v=' + hash.slice(0, 12)
export async function displayFont() {
  const file = '.tmp/' + hash + '.otf'
  let data: Buffer
  if (existsSync(file)) data = readFileSync(file)
  else {
    const response = await fetch(displaySource, { signal: AbortSignal.timeout(18000) })
    if (!response.ok) throw Error('Could not load the shared display font (' + response.status + ')')
    data = Buffer.from(await response.arrayBuffer())
  }
  if (createHash('sha256').update(data).digest('hex') !== hash)
    throw Error('Shared typeface has changed. Check the upstream file before rebuilding.')
  if (!existsSync(file)) {
    mkdirSync('.tmp', { recursive: true })
    writeFileSync(file, data)
  }
  return data
}
