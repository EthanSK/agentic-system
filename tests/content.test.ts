// npm test checks the connected guide and the actual exported media without a browser or API. — GPT-6.3 Astra
import assert from 'node:assert/strict'
import test from 'node:test'
import { readFileSync, readdirSync } from 'node:fs'
import { apps, appIds, groups } from '../src/apps.ts'
import { stories } from '../src/stories.ts'
import { related, connections, results, site, destinations, paths, timelines } from '../src/library.ts'
import { fingerprint, take } from '../studio/fingerprint.ts'
import { nodes } from '../scripts/illustrations.ts'

const read = (path: string) => readFileSync('docs/' + path, 'utf8')
const html = read('index.html')
const unique = (arr: string[]) => assert.equal(new Set(arr).size, arr.length)
test('one connected graph of public tools, examples and app pages', () => {
  unique(paths.map((p) => p.id))
  unique(appIds.map((id) => apps[id].name))
  unique(nodes.map(([id]) => id))
  const seen = new Set([appIds[0]])
  for (const id of seen) for (const peer of connections(id)) seen.add(peer)
  assert.deepEqual(seen, new Set(appIds))
  for (const id of appIds) {
    const { link, group, name } = apps[id]
    const url = new URL(destinations[link])
    assert.equal(url.protocol, 'https:')
    assert.ok(
      ['ethansk.github.io', 'github.com', 'openai.com', 'marketplace.visualstudio.com'].includes(url.hostname),
    )
    assert.ok(related(id).length && connections(id).length, name)
    assert.ok(results(name, group).found.includes(id))
    assert.ok(html.includes('data-id="' + id + '"'))
    for (const peer of connections(id)) assert.ok(connections(peer).includes(id))
  }
  for (const path of paths) {
    assert.ok(html.includes('href="#workflow/' + path.id + '"'))
    assert.ok(path.steps.length >= 2)
    for (const step of path.steps)
      assert.ok(apps[step.app] && step.title && step.text && step.detail && step.example)
  }
})
test('search combines words, category and task names', () => {
  assert.ok(results('  CHAT   voice  ', 'All').found.includes('hey'))
  assert.ok(results('agent bridge', 'All').journeys.some((p) => p.id === 'machines'))
  assert.deepEqual(results('no_such_thing', 'All'), { found: [], journeys: [] })
  const filtered = groups.flatMap((g) => results('', g).found)
  assert.deepEqual(filtered.sort(), [...appIds].sort())
  assert.deepEqual(results('', 'All').found, appIds)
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
  assert.equal(read('site.css'), readFileSync('src/style.css', 'utf8'))
  assert.ok(read('404.html').includes('href="' + site.url + '"'))
  assert.ok(read('notices.txt').includes(readFileSync('LICENSE', 'utf8')))
})
test('the byline, footer, title and share metadata all use the public name', () => {
  assert.equal(site.author, 'Ethan S-K')
  assert.ok(site.description.includes(site.author))
  assert.ok(site.repositorySummary.includes(site.author))
  assert.ok(html.includes('<title>' + site.name + ' — ' + site.author + '</title>'))
  assert.ok(html.includes('<small>by ' + site.author + '</small>'))
  assert.ok(html.includes(site.author + '<span> / </span> PERSONAL SETUP'))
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
test('the public sculpture has no Blender filename stamp', () => {
  const png = readFileSync('studio/assembly.png')
  assert.ok(!png.includes('tEXtFile\0') && !png.includes('assembly.blend'))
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
