// npm test checks the connected guide and the actual exported media without a browser or API. — GPT-6.3 Astra
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { apps, appIds, directoryOrder, featuredApps, colours, groups, foreground } from '../src/apps.ts'
import { stories } from '../src/stories.ts'
import { reviewGesture, reviewProfiles, wandReview } from '../src/review.ts'
import artwork from '../src/artwork.json' with { type: 'json' }
import registry from '../src/links.json' with { type: 'json' }
import {
  features,
  projectImage,
  tile,
  related,
  workflowPeers,
  findConnections,
  stepTip,
  healthNote,
  pointerColours,
  pointerGuide,
  pointerLink,
  matchesHealthCheck,
  results,
  site,
  destinations,
  paths,
  timelines,
} from '../src/library.ts'
import { crunchHash, fingerprint, take } from '../studio/fingerprint.ts'
import { nodes, attachments, route, bonds } from '../src/wiring.ts'
import { handoffs, handoffsFor, integrations, integrationsFor, otherEnd } from '../src/connections.ts'
import { Triangle, Vector3 } from 'three'
import model from '../studio/sculpture.json' with { type: 'json' }

const read = (path: string) => readFileSync('docs/' + path, 'utf8')
const html = read('index.html')
const unique = (arr: string[]) => assert.equal(new Set(arr).size, arr.length)
test('project icons and social cards match the local files and their source credits', async () => {
  const files = new Set<string>()
  const credits = read('notices.txt')
  for (const id of featuredApps) assert.ok(projectImage(id, 'icon'), id)
  for (const id of Object.keys(artwork)) assert.ok(Object.hasOwn(apps, id), id)
  for (const id of appIds) {
    const icon = projectImage(id, 'icon')
    if (icon) {
      assert.ok(tile(id).includes(icon))
      assert.ok(html.includes(icon))
    } else assert.ok(!tile(id).includes('<img'))
    assert.ok(tile(id).includes('#g-' + apps[id].icon))
    if (!Object.hasOwn(artwork, id)) continue
    for (const [role, item] of Object.entries(artwork[id as keyof typeof artwork])) {
      const u = new URL(item.source)
      assert.equal(u.protocol, 'https:')
      assert.ok(
        u.hostname === 'ethansk.github.io' ||
          (id === 'lights' &&
            role === 'icon' &&
            u.hostname === 'github.com' &&
            u.pathname.startsWith('/EthanSK/lights-action/releases/download/')) ||
          (u.hostname === 'raw.githubusercontent.com' && u.pathname.startsWith('/EthanSK/')),
      )
      assert.ok(credits.includes(item.source))
      assert.match(item.original, /^[0-9a-f]{64}$/)
      const file = id + (role === 'card' ? '-card' : '') + '.webp'
      assert.equal(item.file, 'media/apps/' + file)
      files.add(file)
      const bytes = readFileSync('docs/' + item.file)
      assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256)
      const image = await loadImage(bytes)
      assert.deepEqual([image.width, image.height], [item.width, item.height])
      const markup = projectImage(id, role === 'card' ? 'card' : 'icon')
      assert.ok(markup.includes(item.file + '?v=' + item.sha256.slice(0, 10)))
      if (role === 'card') assert.ok(!html.includes(item.file), 'load wide artwork on demand')
    }
  }
  assert.deepEqual(files, new Set(readdirSync('docs/media/apps')))
})

test('one connected graph of public tools, examples and app pages', () => {
  unique(paths.map((p) => p.id))
  unique(appIds.map((id) => apps[id].name))
  unique(nodes.map(([id]) => id))
  const seen = new Set([appIds[0]])
  for (const id of seen) for (const peer of workflowPeers(id)) seen.add(peer)
  assert.deepEqual(seen, new Set(appIds))
  for (const id of appIds) {
    const { link, group, name } = apps[id]
    const url = new URL(destinations[link])
    assert.equal(url.protocol, 'https:')
    assert.ok(
      ['ethansk.github.io', 'github.com', 'openai.com', 'marketplace.visualstudio.com'].includes(url.hostname),
    )
    assert.ok(related(id).length && workflowPeers(id).length, name)
    assert.equal(results(name, group).found[0], id)
    assert.equal(results(name, 'All').found[0], id)
    assert.ok(html.includes('data-id="' + id + '"'))
    for (const peer of workflowPeers(id)) assert.ok(workflowPeers(peer).includes(id))
  }
  for (const path of paths) {
    assert.ok(html.includes('href="#workflow/' + path.id + '"'))
    assert.ok(path.steps.length >= 2)
    for (const step of path.steps)
      assert.ok(apps[step.app] && step.title && step.text && step.detail && step.example)
  }
})
test('both review profiles lead to one wand guide, distinct from the mouse film', () => {
  assert.ok(html.includes('id="review-profiles"'))
  assert.ok(!wandReview.film)
  for (const app of ['wand', 'git', 'mouse'] as const) assert.ok(related(app).includes(wandReview))
  for (const profile of reviewProfiles) {
    assert.ok(html.includes(profile.name))
    assert.ok(results(profile.name, 'All').journeys.includes(wandReview))
  }
  for (const step of wandReview.steps) {
    assert.ok(step.check.vibe && step.check.engineer)
    assert.notEqual(step.check.vibe, step.check.engineer)
  }
  assert.ok(wandReview.steps.some((step) => step.text.includes(reviewGesture)))
  assert.ok(handoffsFor('wand').some((h) => h.to === 'git' && h.text.includes(reviewGesture)))
  assert.ok(stories.some((s) => s.id === 'review' && s.film && s.steps.some((step) => step.app === 'mouse')))
})
test('missed dictation is featured, searchable and separate from a direct Agent Flow integration', () => {
  const recovery = features.find((s) => s.id === 'recording')
  assert.ok(recovery)
  assert.equal(recovery.setupGuide?.anchor, 'recording')
  assert.deepEqual(
    recovery.steps.map((s) => s.app),
    ['obs', 'flow', 'codex', 'recovery'],
  )
  assert.equal(destinations[apps.recovery.link], 'https://github.com/EthanSK/recover-missed-speech')
  assert.ok(handoffsFor('recovery').some((h) => h.to === 'codex'))
  for (const term of ['OBS++', 'MKV', 'missed speech', 'Agent Flow mic', 'recover']) {
    assert.ok(results(term, 'All').journeys.includes(recovery), term)
  }
  for (const { app } of recovery.steps) assert.ok(related(app).includes(recovery))
  assert.deepEqual(
    new Set(findConnections('OBS++').pairs.map((p) => otherEnd(p, 'obs'))),
    new Set(['hey', 'recovery']),
  )
  assert.ok(findConnections('isolated mic').pairs.some((p) => p.from === 'obs' && p.to === 'recovery'))
})
test('the Mac tip uses the same colours for both previews, swatches, copying and search', () => {
  const tip = pointerGuide()
  assert.ok(html.includes(tip))
  for (const [part, colour] of Object.entries(pointerColours)) {
    assert.match(colour, /^#[0-9A-F]{6}$/)
    assert.equal(tip.split(`${part === 'fill' ? 'fill' : 'stroke'}="${colour}"`).length, 3)
    assert.ok(tip.includes('background:' + colour))
    assert.ok(tip.includes('<code>' + colour.slice(1) + '</code>'))
    assert.ok(pointerLink(colour))
  }
  for (const query of ['pointer colours', 'cursor color', 'purple and blue', 'mouse outline'])
    assert.ok(pointerLink(query).includes('href="#pointer"'))
  for (const query of [' ', 'voice', 'bettergit']) assert.equal(pointerLink(query), '')
})
test('the daily review is a searchable side note with a direct public link', () => {
  assert.ok(html.includes(`<aside id="daily-health-check">${healthNote()}</aside>`))
  assert.ok(healthNote().includes('href="https://github.com/EthanSK/daily-health-check"'))
  for (const term of ['daily checks', 'healthcheck', 'daily-health-check', 'disk space', 'scheduled jobs', 'backups'])
    assert.ok(matchesHealthCheck(term), term)
  assert.equal(matchesHealthCheck('Chrome video'), false)
})
test('search combines words, category and task names', () => {
  assert.ok(results('  CHAT   voice  ', 'All').found.includes('hey'))
  assert.ok(results('agent bridge', 'All').journeys.some((p) => p.id === 'machines'))
  assert.deepEqual(results('no_such_thing', 'All'), { found: [], journeys: [] })
  const filtered = groups.flatMap((g) => results('', g).found)
  assert.deepEqual(filtered.sort(), [...appIds].sort())
  assert.deepEqual(results('', 'All').found, directoryOrder)
  assert.deepEqual(results('BetterGit', 'All'), results('Better Git', 'All'))
  assert.ok(results('BetterGit', 'All').found.includes('git'))
})
test('the initial HTML and filtered directory prioritise the same frequently used tools', () => {
  unique(directoryOrder)
  assert.deepEqual(new Set(directoryOrder), new Set(appIds))
  assert.deepEqual(directoryOrder.slice(0, featuredApps.length), featuredApps)
  assert.deepEqual(featuredApps.slice(0, 5), ['flow', 'mouse', 'hey', 'wand', 'reply'])
  for (const id of ['bridge', 'fleet', 'git', 'terminals', 'model', 'hey'] as const)
    assert.ok(featuredApps.includes(id))
  assert.ok(directoryOrder.indexOf('cook') >= featuredApps.length)
  assert.equal(directoryOrder.at(-1), 'cook')
  for (const id of ['hand', 'dj', 'daw', 'training']) assert.ok(!Object.hasOwn(apps, id))
  const cards = [...html.matchAll(/<a class="directory-card"( hidden)? [^>]*?data-id="([^"]+)"/g)]
  assert.deepEqual(
    cards.map((m) => m[2]),
    directoryOrder,
  )
  assert.deepEqual(
    cards.filter((m) => !m[1]).map((m) => m[2]),
    featuredApps,
  )
  for (const group of groups)
    assert.deepEqual(
      results('', group).found,
      directoryOrder.filter((id) => apps[id].group === group),
    )
})
test('visitors meet the main controls before the specialist examples', () => {
  assert.equal(features[0], stories[0])
  assert.deepEqual(features.slice(0, 3).map(s => s.id), ['overview', 'voice', 'sofa'])
  assert.deepEqual(stories[0].steps.map(s => s.app), ['mouse', 'flow', 'codex', 'hey', 'wand'])
  assert.doesNotMatch(JSON.stringify([stories[0], site, apps.flow, apps.mouse]), /download|tiny timer/i)
  assert.ok(html.includes('href="#video/overview"'))
  assert.ok(html.includes('href="#app/flow">Agent Flow</a>'))
  assert.ok(html.includes('href="#app/mouse">Agentic Mouse</a>'))
})
test('the public directory, hardware and examples reflect the current setup', async () => {
  assert.deepEqual(new Set(Object.keys(destinations)), new Set(appIds.map((id) => apps[id].link)))
  assert.match(registry.revision, /^[a-f0-9]{40}$/)
  for (const file of Object.keys(registry.images)) {
    assert.ok(html.includes('media/' + file), file)
    const img = await loadImage('docs/media/' + file)
    assert.ok(img.width > 100 && img.height > 100)
  }
  const wand = await loadImage('docs/' + artwork.wand.icon.file)
  const ctx = createCanvas(wand.width, wand.height).getContext('2d')
  ctx.drawImage(wand, 0, 0)
  const alpha = ctx.getImageData(0, 0, wand.width, wand.height).data.filter((_, i) => i % 4 === 3)
  assert.ok(alpha.filter((a) => !a).length > alpha.length / 3, 'Show the wand on transparent film')
  assert.ok(alpha.some((a) => a === 255))
  assert.ok(artwork.lights.icon.source.includes('/lights-action/releases/download/'))
  assert.ok(apps.flow.use.includes(apps.media.name))
  assert.ok(destinations[apps.media.link].endsWith('/AgentFlow/tree/main/companions'))
  assert.deepEqual(
    stories.map((s) => s.id),
    ['overview', 'voice', 'machines', 'review'],
  )
  assert.deepEqual(new Set(Object.keys(timelines)), new Set(stories.map((s) => s.id)))
  assert.deepEqual(
    new Set(readdirSync('docs/media').filter((f) => f.endsWith('.mp4'))),
    new Set(stories.map((s) => s.id + '.mp4')),
  )
  assert.doesNotMatch(JSON.stringify([apps, paths]), /Agentic DJ|Control Hand|Ethan spots|while Ethan talks/i)
  for (const term of ['Computer Use', 'Voice mode', 'Ultrafast']) assert.ok(apps.codex.summary.includes(term))
  for (const id of ['corrections', 'decision', 'debugging', 'publish', 'earlier', 'reminders'])
    assert.ok(paths.some((s) => s.id === id))
})
test('static site has local dependencies and accurate public metadata', () => {
  assert.ok(html.includes('<link rel="canonical" href="' + site.url + '">'))
  for (const [, src] of html.matchAll(/\bsrc="([^"]+)"/g)) {
    assert.ok(!/:|^\/|\.\./.test(src), src)
    assert.ok(readFileSync('docs/' + src.split('?')[0]).length > 0)
  }
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), (m) => m[1])
  unique(ids)
  for (const [, name] of html.matchAll(/<use href="#([^"]+)"/g)) assert.ok(ids.includes(name), name)
  assert.ok(read('site.css').endsWith(readFileSync('src/style.css', 'utf8')))
  assert.ok(read('404.html').includes('href="' + site.url + '"'))
  assert.ok(read('notices.txt').includes(readFileSync('LICENSE', 'utf8')))
})
test('public copy uses Ethan S-K and GitHub links keep the username', () => {
  assert.equal(site.author, 'Ethan S-K')
  assert.ok(site.description.includes(site.author))
  assert.ok(site.repositorySummary.includes(site.author))
  assert.ok(html.includes('<title>' + site.name + ' — ' + site.author + '</title>'))
  assert.ok(html.includes('<small>by ' + site.author + '</small>'))
  assert.equal(site.tagline, `Copy ${site.author}’s Agentic Setup for the future.`)
  assert.equal(site.setupName, 'Ethan’s Setup')
  assert.equal(html.split(site.setupName).length - 1, 2, 'Photo and footer links use the same title')
  assert.ok(apps.learn.example.includes(site.author))
  assert.ok(paths.find((path) => path.id === 'memory')?.steps[0].example.includes(site.author))
  const copy = html + JSON.stringify([apps, paths, handoffs, integrations])
  assert.doesNotMatch(copy.replace(/https?:\/\/[^"\s]+/g, ''), /\bethansk\b/i)
  assert.ok(html.includes(site.tagline))
  assert.ok(!html.includes('<b>Personal setup</b>'))
  assert.ok(html.includes('href="' + site.setup + '"'))
  for (const key of [
    'og:title',
    'og:description',
    'og:image:alt',
    'twitter:title',
    'twitter:description',
    'twitter:image:alt',
  ]) {
    const value = html.split('"' + key + '" content="')[1].split('"')[0]
    assert.ok(value.includes(site.author), key)
  }
  assert.equal(new URL(site.source).pathname.split('/')[1], 'EthanSK')
})
test('each connection on the map has one shared explanation in both directions', () => {
  unique(handoffs.map((h) => [h.from, h.to].sort().join('-')))
  const sockets = attachments(model)
  for (const height of [632, 800]) {
    const positions = Object.fromEntries(sockets.map((s) => [s.id, route(s, s.rest, s.tip, height)]))
    const { lines, branches } = bonds(positions, height)
    const onMap = new Set([...Object.keys(positions), ...Object.keys(branches)])
    const seen = new Set(['codex'])
    for (const id of seen) {
      for (const { from, to } of lines) {
        if (from === id) seen.add(to)
        if (to === id) seen.add(from)
      }
    }
    assert.deepEqual(seen, onMap)
    assert.ok(lines.some(({ key }) => key === 'model-codex'))
    for (const { key, from, to, path, joint } of lines) {
      const item = handoffsFor(from).find((h) => h.to === to && h.from === from)
      assert.ok(item && item.text.trim().length > 20 && handoffsFor(to).includes(item), key)
      assert.ok(Number.isFinite(joint.x) && Number.isFinite(joint.y) && !path.includes('NaN'))
      assert.ok(html.includes('data-joint="' + key + '"'), key)
    }
  }
})
test('the connection list covers the directory and distinguishes apps from external controls', () => {
  assert.ok(html.includes('href="#connections"'))
  assert.ok(html.includes('data-joint="hey-codex"'))
  unique(integrations.map(({ app, name }) => app + '-' + name))
  for (const id of appIds) {
    const { pairs, services } = findConnections(apps[id].name)
    assert.ok(handoffsFor(id).length + integrationsFor(id).length > 0, apps[id].name)
    assert.deepEqual(pairs, handoffsFor(id))
    assert.deepEqual(services, integrationsFor(id))
  }
  const { pairs, services } = findConnections('  HEY  Mac ')
  assert.deepEqual(
    new Set(pairs.map((h) => otherEnd(h, 'hey'))),
    new Set([
      'flow',
      'codex',
      'bridge',
      'lights',
      'model',
      'voice',
      'media',
      'mouse',
      'wand',
      'obs',
      'soundpost',
    ]),
  )
  assert.equal(results('obs', 'All').found[0], 'obs')
  assert.ok(findConnections('obs').pairs.some((p) => p.from === 'hey' && p.to === 'obs'))
  for (const term of ['spotify', 'youtube', 'microphones', 'shortcuts', 'hue']) {
    assert.ok(
      services.some((s) => s.name.toLowerCase().includes(term)),
      term,
    )
    assert.ok(results(term, 'All').found.includes('hey'))
  }
  assert.equal(findConnections('Hey Mac rewind').pairs[0].to, 'media')
  assert.deepEqual(findConnections('no_such_thing'), { match: undefined, pairs: [], services: [] })
  for (const { steps } of paths)
    for (const { app, example } of steps) {
      for (const selected of [true, false]) assert.ok(stepTip(app, example, selected).includes(example))
    }
})
test('Soundpost distinguishes playback, permissioned clients and optional features', () => {
  const { match, pairs, services } = findConnections('Soundpost')
  assert.equal(match, 'soundpost')
  assert.deepEqual(
    new Set(pairs.map((h) => otherEnd(h, 'soundpost'))),
    new Set(['codex', 'hey', 'lights', 'gong']),
  )
  assert.deepEqual(
    new Set(services.map((s) => s.name)),
    new Set(['Spotify', 'App playback levels', 'Player Meter']),
  )
  assert.ok(!handoffsFor('lights').some((h) => otherEnd(h, 'lights') === 'codex'))
  assert.deepEqual(
    new Set(handoffsFor('gong').map((h) => otherEnd(h, 'gong'))),
    new Set(['soundpost', 'flow', 'codex']),
  )
  for (const [query, id] of [
    ['pause a Chrome video', 'hey'],
    ['boost Codex', 'lights'],
  ] as const) {
    const [pair] = findConnections('Soundpost ' + query).pairs
    assert.equal(otherEnd(pair, 'soundpost'), id)
    assert.ok(pair.optional)
    assert.ok(results(query, 'All').found.includes('soundpost'))
  }
  for (const id of ['soundpost', 'gong'] as const) {
    assert.ok(projectImage(id, 'icon') && projectImage(id, 'card'))
    assert.equal(destinations[apps[id].link], 'https://ethansk.github.io/' + apps[id].link + '/')
  }
  assert.deepEqual(
    related('soundpost').map((p) => p.id),
    ['music', 'gong', 'reply-pause'],
  )
  assert.ok(features.some((p) => p.id === 'music'))
  assert.ok(results('Spotify Codex', 'All').journeys.some((p) => p.id === 'music'))
  assert.equal(findConnections('rekordbox').services[0].app, 'soundpost')
  assert.equal(findConnections('sound post').match, 'soundpost')
  assert.ok(findConnections('reply activity').pairs.some((h) => h.from === 'codex' && h.to === 'soundpost'))
  assert.ok(results('reply activity', 'All').journeys.some((p) => p.id === 'music'))
})
test('the public sculpture has no Blender filename stamp', () => {
  const png = readFileSync('studio/assembly.png')
  assert.ok(!png.includes('tEXtFile\0') && !png.includes('assembly.blend'))
})
test('the optional crunch uses the current Blender scene and licensed font', () => {
  assert.equal(crunchHash(), readFileSync('studio/crunch.sha256', 'utf8').trim())
  assert.ok(html.includes('data-poses="media/crunch.webp?v='))
  assert.ok(read('site.css').includes("url('some-time-later.woff2?v="))
  assert.equal(readFileSync('docs/some-time-later.woff2').subarray(0, 4).toString(), 'wOF2')
  assert.ok(read('notices.txt').includes(readFileSync('studio/some-time-later.LICENSE', 'utf8')))
})
test('the 3D view and still masthead are published with their current sources', () => {
  const mesh = JSON.parse(readFileSync('studio/sculpture.json', 'utf8'))
  const layout = JSON.parse(readFileSync('src/crunch.json', 'utf8'))
  assert.equal(mesh.parts.length, 11)
  assert.equal(mesh.poses.length, layout.rows * layout.columns)
  for (const row of mesh.poses) {
    assert.equal(row.length, mesh.parts.length)
    for (const matrix of row) assert.ok(matrix.length === 16 && matrix.every(Number.isFinite))
  }
  for (const part of mesh.parts) {
    assert.equal(part.points.length % 5, 0)
    assert.ok(part.indices.every((i: number) => Number.isInteger(i) && i >= 0 && i < part.points.length / 5))
  }
  for (const file of ['orbit.js', 'media/paint.webp', 'media/squidward.png']) {
    const digest = createHash('sha256')
      .update(readFileSync('docs/' + file))
      .digest('hex')
      .slice(0, 10)
    assert.ok(html.includes(file + '?v=' + digest))
  }
  assert.ok(read('notices.txt').includes(readFileSync('node_modules/three/LICENSE', 'utf8')))
})
test('the PNG matches the masthead drawing and is transparent around the figure', async () => {
  const drawing = await loadImage('src/squidward.svg')
  const png = readFileSync('docs/media/squidward.png')
  const { width, height } = drawing
  const canvas = createCanvas(width, height)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(drawing, 0, 0)
  assert.ok(png.equals(canvas.toBuffer('image/png')), 'Rebuild the masthead from its SVG')
  assert.ok(html.includes('alt="Squidward mid-crunch" width="' + width + '" height="' + height + '"'))
  const { data } = ctx.getImageData(0, 0, width, height)
  let clear = 0,
    opaque = 0
  for (let i = 0; i < width * height; i++) {
    const alpha = data[4 * i + 3]
    if (!alpha) clear++
    if (alpha === 255) opaque++
    if (i < width || i >= width * (height - 1) || i % width === 0 || i % width === width - 1)
      assert.equal(alpha, 0, 'Cropped masthead drawing')
  }
  assert.ok(clear > width * height * 0.3 && opaque > width * height * 0.25)
})
test('each wire is fixed to a real triangle of the named mesh and its two initial layouts are current', () => {
  for (const socket of attachments(model)) {
    const { local, part, id, rest, tip } = socket
    const { points, indices } = model.parts[part]
    const vertex = (i: number) => new Vector3().fromArray(points, indices[i] * 5)
    const pin = new Vector3(...local)
    let closest = Infinity
    for (let i = 0; i < indices.length; i += 3) {
      const triangle = new Triangle(vertex(i), vertex(i + 1), vertex(i + 2))
      closest = Math.min(closest, triangle.closestPointToPoint(pin, new Vector3()).distanceTo(pin))
    }
    assert.ok(closest < 0.00001, id + ' is ' + closest + ' units from its surface')
    for (const height of [632, 800]) assert.ok(html.includes(route(socket, rest, tip, height).path))
  }
})
test('one palette supplies the artwork, controls and app colours', () => {
  const css = read('site.css')
  for (const [key, swatch] of Object.entries(colours)) {
    assert.ok(css.includes('--' + key + ': ' + swatch + ';'))
    const luminance = (hex: string) =>
      hex
        .slice(1)
        .match(/../g)!
        .reduce((l, part, i) => {
          const v = Number.parseInt(part, 16) / 255
          return l + [0.2126, 0.7152, 0.0722][i] * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
        }, 0)
    const a = luminance(swatch) + 0.05,
      b = luminance(foreground(swatch)) + 0.05
    assert.ok(Math.max(a, b) / Math.min(a, b) >= 4.5, key)
  }
  const digest = createHash('sha256').update(readFileSync('docs/media/pigment.webp')).digest('hex').slice(0, 10)
  assert.ok(css.includes('media/pigment.webp?v=' + digest))
  const mark = read('brand.svg')
  // Three rows of five and two uprights of two. More app icons should never extend the S. — GPT-6.3 Astra
  const iconOrder = directoryOrder.filter((id) => projectImage(id, 'icon')).slice(0, 19)
  assert.equal(iconOrder.length, 19)
  const paints = [...mark.matchAll(/<rect [^>]+fill="(#[a-f0-9]+)"/gi)].map((match) => match[1])
  assert.deepEqual(
    paints,
    iconOrder.map((id) => apps[id].color),
  )
  assert.equal(mark.match(/<image /g)?.length, iconOrder.length)
  for (const app of Object.values(apps)) assert.ok(Object.values(colours).includes(app.color))
})
test('only voice takes used in the published stories are included', () => {
  const expected = new Set(stories.flatMap((s) => s.steps.map((t) => take(t.text))))
  assert.deepEqual(new Set(readdirSync('audio').map((f) => 'audio/' + f)), expected)
})
for (const s of stories)
  test(s.id + ' movie has matching chapters, captions, voice and artwork', () => {
    const base = 'media/' + s.id
    const track = timelines[s.id]
    assert.equal(track.fingerprint, fingerprint(s))
    assert.equal(track.starts.length, s.steps.length)
    assert.equal(track.starts[0], 0)
    const video = readFileSync('docs/' + base + '.mp4')
    assert.ok(video.includes('avc1') && video.includes('mp4a'))
    assert.ok(video.indexOf('moov') > 0 && video.indexOf('moov') < video.indexOf('mdat'))
    assert.ok(readFileSync('docs/' + base + '.webp').includes('WEBP'))
    const cues = read(base + '.vtt')
      .trim()
      .split('\n\n')
    assert.equal(cues.shift(), 'WEBVTT')
    let end = 0
    const lines = cues.map((cue) => {
      const [range, text] = cue.split('\n')
      const [a, b] = range.split(' --> ').map((ts) => ts.split(':').reduce((n, t) => 60 * n + Number(t), 0))
      assert.ok(a >= end && b > a && b <= track.duration, range)
      end = b
      return { a, text }
    })
    for (const [i, step] of s.steps.entries()) {
      assert.ok(step.scene)
      assert.equal(
        lines
          .filter((c) => c.a >= track.starts[i] && c.a < (track.starts[i + 1] ?? track.duration))
          .map((c) => c.text)
          .join(' '),
        step.text,
      )
    }
  })
