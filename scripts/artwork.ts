// npm run artwork imports Ethan's public app icons and the social cards the
// projects advertise. The site never fetches these from visitors' browsers. — GPT-6.3 Astra
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { createCanvas, loadImage, Image } from '@napi-rs/canvas'
import { apps, appIds, type AppId } from '../src/apps.ts'
import registry from '../src/links.json' with { type: 'json' }

const urls: Record<string, string> = registry.urls
const repo = (id: AppId, path: string, branch = 'main') =>
  'https://raw.githubusercontent.com/EthanSK/' + apps[id].link.replace(/^repo:/, '') + '/' + branch + '/' + path
// Prefer the actual Mac/extension artwork where the website has a different
// mark or no home screen icon. The bridge is Agent Flow's browser companion.
const icons: Partial<Record<AppId, string>> = {
  mouse: repo('mouse', 'Resources/AppIcon.png'),
  media: repo('flow', 'companions/youtube-bridge/artwork/AppIcon.svg'),
  codex: new URL('desktop/icons/chatgpt.png', urls[apps.reply.link]).href,
  swarm: repo('swarm', 'Resources/AppIcon.iconset/icon_256x256.png'),
  chime: repo('chime', 'site/assets/favicon.svg'),
  git: repo('git', 'src/icon.png'),
  terminals: repo('terminals', 'icon.png', 'master'),
}
const hash = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex')
async function get(url: string) {
  const u = new URL(url)
  if (
    u.protocol !== 'https:' ||
    !(
      u.hostname === 'ethansk.github.io' ||
      (u.hostname === 'raw.githubusercontent.com' && u.pathname.startsWith('/EthanSK/'))
    )
  )
    throw Error('Unexpected artwork origin ' + url)
  const r = await fetch(url, { signal: AbortSignal.timeout(20000), redirect: 'error' })
  if (!r.ok) throw Error(url + ' returned ' + r.status)
  return r
}
const files = new Map<string, Buffer>()
async function asset(key: string, url: string, role: 'icon' | 'card') {
  const r = await get(url)
  const mime = r.headers.get('content-type')?.split(';')[0]
  if (!mime?.startsWith('image/')) throw Error('Not an image ' + url)
  const bytes = Buffer.from(await r.arrayBuffer())
  let image: Image
  if (mime === 'image/svg+xml') {
    // Rasterise vectors locally. Never insert third-party markup into the page.
    if (/<(?:script|foreignObject)\b|(?:href|src)\s*=\s*["'](?!#|data:image\/)/i.test(bytes.toString()))
      throw Error('External SVG dependency ' + url)
    image = new Image(256, 256)
    image.src = bytes
    await image.decode()
  } else image = await loadImage(bytes)
  const limit = role === 'icon' ? 224 : 880
  const scale = Math.min(1, limit / image.width)
  const width = Math.round(image.width * scale),
    height = Math.round(image.height * scale)
  if (!width || !height || (role === 'card' && width / height < 1.3))
    throw Error('Unexpected ' + role + ' size ' + url)
  const out = createCanvas(width, height)
  const ctx = out.getContext('2d')
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height).data
  if (!pixels.some((a, i) => i % 4 === 3 && a > 128)) throw Error('Empty image ' + url)
  const data = out.toBuffer('image/webp', role === 'icon' ? 97 : 90)
  const file = 'media/apps/' + key + '.webp'
  files.set(file, data)
  return { source: url, original: hash(bytes), file, width, height, sha256: hash(data) }
}
async function artwork(id: AppId) {
  const page = urls[apps[id].link]
  let icon = icons[id],
    card: string | undefined
  if (new URL(page).hostname === 'ethansk.github.io') {
    const html = await (await get(page)).text()
    const tags = Array.from(html.matchAll(/<(?:meta|link)\b[^>]*>/gi), (m) => m[0])
    const href = (rel: string) =>
      tags.find((t) => t.includes('rel="' + rel + '"'))?.match(/href="([^"]+)"/)?.[1]
    const shortcut = href('apple-touch-icon') ?? href('icon')
    if (!icon && shortcut) icon = new URL(shortcut, page).href
    const social = tags.find((t) => t.includes('property="og:image"'))?.match(/content="([^"]+)"/)?.[1]
    if (social) card = new URL(social, page).href
  }
  if (!icon && !card) return
  const result = {
    icon: icon ? await asset(id, icon, 'icon') : undefined,
    card: card ? await asset(id + '-card', card, 'card') : undefined,
  }
  console.log(id, icon, card ?? '')
  return result
}
// Finish every download before replacing any checked-in snapshot.
// Refresh one renamed project without replacing unrelated sites' snapshots.
const requested = new Set(process.argv.slice(2))
const selected = requested.size ? appIds.filter((id) => requested.has(id)) : appIds
if (requested.size && selected.length !== requested.size) throw Error('Unknown project ID')
const entries: Partial<Record<AppId, Awaited<ReturnType<typeof artwork>>>> = requested.size
  ? JSON.parse(readFileSync('src/artwork.json', 'utf8'))
  : {}
for (let i = 0; i < selected.length; i += 4) {
  const ids = selected.slice(i, i + 4)
  const values = await Promise.all(ids.map(artwork))
  ids.forEach((id, j) => {
    if (values[j]) entries[id] = values[j]
    else delete entries[id]
  })
}
const directory = 'docs/media/apps'
// A changed upstream page can accidentally drop an image. Review omissions
// before replacing the manifest or leaving an unused file in the public tree.
if (existsSync(directory)) {
  const referenced = new Set(Object.values(entries).flatMap((entry) =>
    [entry?.icon?.file, entry?.card?.file].filter(Boolean)))
  const missing = readdirSync(directory).filter(
    (name) => name.endsWith('.webp') && !referenced.has('media/apps/' + name),
  )
  if (missing.length) throw Error('Check missing artwork before refresh: ' + missing.join(', '))
}
mkdirSync(directory, { recursive: true })
for (const [file, bytes] of files) writeFileSync('docs/' + file, bytes)
writeFileSync('src/artwork.json', JSON.stringify(entries, null, 2) + '\n')
console.log(Object.keys(entries).length + ' projects, ' + files.size + ' images')
