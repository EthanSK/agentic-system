// npm run build produces the complete Pages site. Only docs/ is served. — GPT-6.3 Astra
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fingerprint } from '../studio/fingerprint.ts'
import { build } from 'esbuild'
import { createCanvas } from '@napi-rs/canvas'
import { apps, appIds, groups } from '../src/apps.ts'
import { stories } from '../src/stories.ts'
import {
  paths,
  site,
  icon,
  features,
  mediaFile,
  duration,
  destinations,
  appTrail,
  timelines,
  escape,
  tile,
  directoryCard,
  pathway,
} from '../src/library.ts'
import { terminal, texture, ink, scrap, sparkle, paint, stroke } from '../studio/paint.ts'
import { glyph, fonts, drawIcon, type } from '../studio/art.ts'
import { map, illustration, emblem, nodes, star } from './illustrations.ts'

const read = (s: string) => readFileSync(s, 'utf8')
const save = (s: string, v: string | Buffer) => writeFileSync('docs/' + s, v)
const stamp = (s: string) =>
  createHash('sha256')
    .update(readFileSync('docs/' + s))
    .digest('hex')
    .slice(0, 10)
const cover = 'media/preview.jpg'
const name = site.name + ' — Ethan SK'
const mediaNames = ['bricolage', 'inter', 'plex']
const about =
  'Explore the tools Ethan SK uses to dictate a request, coordinate agents across Macs and review their work.'
const alt = site.name + ' with eight of Ethan’s apps on watercolour cards around a hand-drawn terminal.'
const [first, ...rest] = site.name.split(' ')
const second = rest.join(' ')
const mark = read('node_modules/@primer/octicons/build/svg/mark-github-24.svg').replace(
  '<svg ',
  '<svg aria-hidden="true" fill="currentColor" ',
)
const cards = features
  .map(
    (
      s,
    ) => `<a class="feature ${s.id}" href="#workflow/${s.id}" data-tip="Follow ${s.steps.length} steps or watch the ${duration(s.id)} video">
 <div class="picture">${illustration(s.id)}</div>
 <div class="feature-info"><div class="mini-strip">${appTrail(s).map(tile).join('')}<span>${s.steps.length} steps</span></div>
 <h3>${s.title}</h3><p>${s.summary}</p>${icon('arrow-up-right', 21)}</div></a>`,
  )
  .join('')

for (const story of stories) {
  if (!story.film) continue
  if (fingerprint(story) !== timelines[story.id].fingerprint || !existsSync('docs/media/' + story.id + '.mp4'))
    throw Error('Render ' + story.id + ' before publishing')
}
for (const app of Object.values(apps)) {
  if (!destinations[app.link]) throw Error('Refresh the public links for ' + app.name)
}
const videoCards = stories
  .map(
    (s) => `<a class="film-card" href="#video/${s.id}" data-tip="Play with chapters and English captions">
 <div class="screen"><img src="${mediaFile(s.id, 'webp')}" alt="" width="1280" height="720" fetchpriority="low"><span>${icon('play', 14)}${duration(s.id)}</span></div>
 <h3>${s.title}</h3><p>${s.summary}</p></a>`,
  )
  .join('')
const allIcons = new Set([
  'play',
  'pause',
  'search',
  'x',
  'menu',
  'layout-grid',
  'mouse-pointer-2',
  'arrow-up-right',
  'chevron-down',
  'chevron-right',
  'chevron-left',
  'arrow-up',
  'arrow-right',
  'arrow-left',
  'book-open',
  'circle-play',
  'check',
  'copy',
  'list',
  'list-filter',
  'rotate-ccw',
  'layers',
  'route',
  ...Object.values(apps).map((a) => a.icon),
])
const symbols = Array.from(
  allIcons,
  (key) => `<symbol viewBox="0 0 24 24" id="g-${key}">${glyph(key)}</symbol>`,
).join('')
const monitor = terminal()
save('media/terminal.webp', monitor.toBuffer('image/webp', 95))
// Only the films and social image need the full-size grain. — GPT-6.3 Astra
const grain = createCanvas(448, 448)
grain.getContext('2d').drawImage(texture, 0, 0, grain.width, grain.height)
save('media/wash.webp', grain.toBuffer('image/webp', 75))
save('brand.svg', emblem)
for (const [i, [pkg, filename]] of fonts.entries())
  copyFileSync('node_modules/' + pkg + '/files/' + filename + '.woff2', 'docs/' + mediaNames[i] + '.woff2')
save(
  'notices.txt',
  [
    'LICENSING.md',
    'LICENSE',
    ...['lucide-static', '@primer/octicons', ...fonts.map((f) => f[0])].map(
      (pkg) => 'node_modules/' + pkg + '/LICENSE',
    ),
  ]
    .map((path) => path.replace('node_modules/', '') + '\n\n' + read(path))
    .join('\n\n'),
)
save('.nojekyll', '')
save('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site.url + 'sitemap.xml\n')
save(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site.url}</loc></url></urlset>`,
)
await socialCard()
await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'esm',
  outfile: 'docs/site.js',
  minify: true,
  target: 'es2022',
})
save('site.css', read('src/style.css'))
save(
  'index.html',
  `<!doctype html>
<html lang="en"><head>
 <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${name}</title><meta name="theme-color" content="#ffffff">
 <meta name="description" content="${about}">
 <link rel="canonical" href="${site.url}">
 <meta property="og:type" content="website"><meta property="og:url" content="${site.url}">
 <meta name="twitter:card" content="summary_large_image">
 ${[
   ['title', name],
   ['description', about],
   ['image', site.url + cover + '?v=' + stamp(cover)],
   ['image:alt', alt],
 ]
   .map(
     ([key, value]) =>
       `<meta property="og:${key}" content="${escape(value)}"><meta name="twitter:${key}" content="${escape(value)}">`,
   )
   .join('\n ')}
 <meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
 <link rel="icon" href="brand.svg?v=${stamp('brand.svg')}" type="image/svg+xml"><link rel="preload" href="bricolage.woff2" as="font" type="font/woff2" crossorigin>
 <link rel="stylesheet" href="site.css?v=${stamp('site.css')}"><script type="module" src="site.js?v=${stamp('site.js')}"></script>
</head><body>
 <a class="skip" href="#workflows" data-tip="Skip the introduction and map">Skip to workflows</a>
 <svg class="sprites" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${symbols}</svg>
 <header><div class="shell nav-bar">
 <a class="brand" href="#overview" data-tip="Back to the interactive app map"><img src="brand.svg?v=${stamp('brand.svg')}" alt="" width="39" height="39">${site.name}</a>
 <nav aria-label="Main" id="nav">
 <a href="#overview" aria-current="location" data-tip="Choose an app on the map">Overview</a>
 <a href="#workflows" data-tip="Follow a task step by step">Workflows</a>
 <a href="#apps" data-tip="Browse ${appIds.length} apps, skills and tools">Apps</a>
 <a href="#videos" data-tip="Watch ${stories.length} narrated walkthroughs">Videos</a>
 </nav><div class="tools">
 <a href="#search" class="search-button" aria-label="Search apps and workflows" data-tip="Search the whole site (/)">${icon('search', 21)}</a>
 <a class="github" href="${site.source}" data-tip="Website source and video scripts" aria-label="GitHub repository">${mark}<span>GitHub</span>${icon('arrow-up-right', 15)}</a>
 <button type="button" class="menu" id="menu" aria-controls="nav" aria-expanded="false" aria-label="Menu">${icon('menu', 24)}</button>
 </div></div></header>
 <main><section class="intro" id="overview" aria-labelledby="site-name"><i aria-hidden="true" class="edge left"></i><i aria-hidden="true" class="edge right"></i><div class="shell hero">
 <div class="copy"><a class="byline" href="${site.setup}" data-tip="Explore Ethan’s desk and hardware"><i></i>ETHAN SK<span> / </span> PERSONAL SETUP</a>
 <h1 id="site-name"><b>${first}</b> <span>${second}</span><i aria-hidden="true">${star}</i></h1>
 <p>${site.description}</p>
 <div class="actions"><a class="button primary" href="#video/overview" data-tip="Watch the whole process from dictation to review">${icon('play', 17)} Watch overview <span>${duration('overview')}</span></a>
 <a class="button secondary" href="#apps" data-tip="Browse by task or search the directory">${icon('layout-grid', 18)}Explore apps</a></div>
 </div>${map()}</div></section>
 <section id="workflows" class="shell section"><div class="section-top">
 <h2>Workflows</h2>
 <button type="button" class="text-button" data-tip="Show the complete list of tasks" id="more" aria-controls="more-workflows" aria-expanded="false">View all workflows ${icon('arrow-right', 17)}</button></div>
 <div class="features">${cards}</div><div class="flow-list" id="more-workflows" hidden>${paths
   .filter((s) => !features.includes(s))
   .map((s) => pathway(s))
   .join('')}</div>
 </section>
 <section id="apps" class="shell section"><div class="section-top"><h2>Apps &amp; Skills</h2>
 <label class="field">${icon('search', 18)}<input id="filter" type="search" autocomplete="off" aria-label="Search apps and skills" placeholder="Search apps and skills…" data-tip="Try a task like dictation or testing"></label></div>
 <div class="filters" aria-label="Filter by category" role="group">${['All', ...groups].map((g) => `<button type="button" aria-pressed="${g === 'All'}" data-group="${escape(g)}">${escape(g)} <span>${g === 'All' ? appIds.length : appIds.filter((id) => apps[id].group === g).length}</span></button>`).join('')}</div>
 <p class="sr" role="status" id="count"></p><div class="directory">${appIds.map(directoryCard).join('')}</div>
 <div class="empty" id="empty" hidden>No apps match your search.<button type="button" class="text-button" id="reset">${icon('rotate-ccw', 16)}Reset filters</button></div>
 <button type="button" class="disclose button secondary" id="all-apps" aria-expanded="false">${icon('chevron-down', 18)}Show all ${appIds.length} apps and skills</button></section>
 <section class="shell section" id="videos"><div class="section-top"><h2>Videos</h2></div><div class="films">${videoCards}</div></section>
 <noscript><section class="shell"><h2>Project links</h2>${appIds.map((id) => `<p><a href="${destinations[apps[id].link]}">${apps[id].name}</a></p>`).join('')}${stories.map((s) => `<p><a href="${mediaFile(s.id, 'mp4')}">${s.title}</a></p>`).join('')}</section></noscript>
 </main>
 <footer><div class="shell foot"><span><img src="brand.svg?v=${stamp('brand.svg')}" loading="lazy" alt="" width="30" height="30">${site.name} <small>by Ethan SK</small></span>
 <div><a href="${site.setup}">Ethan’s setup ${icon('arrow-up-right', 14)}</a><a href="${site.source}">GitHub ${icon('arrow-up-right', 14)}</a><a href="notices.txt">Licences</a><a href="#overview" aria-label="Back to top" data-tip="Return to the app map">${icon('arrow-up')}</a></div></div>
 <p class="shell">The examples show how the tools fit together. This guide has no access to your apps, microphone or files.</p></footer>
 <dialog id="detail"></dialog><div id="hint" role="tooltip" hidden></div>
</body></html>`,
)
save(
  '404.html',
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page Not Found · ${site.name}</title><link rel="stylesheet" href="${site.url}site.css?v=${stamp('site.css')}"></head><body><main class="missing"><img src="${site.url}brand.svg?v=${stamp('brand.svg')}" alt="" width="68" height="68"><h1>Page Not Found</h1><a class="button primary" href="${site.url}">Back to ${site.name}</a></main></body></html>`,
)
console.log('Built', appIds.length, 'tools,', paths.length, 'workflows,', stories.length, 'films')

async function socialCard() {
  const c = createCanvas(1200, 630),
    p = c.getContext('2d')
  p.fillStyle = '#fff'
  p.fillRect(0, 0, 1200, 630)
  paint(
    p,
    [
      [0, 560],
      [89, 613],
      [69, 659],
      [0, 659],
    ],
    '#81d4ff',
  )
  paint(
    p,
    [
      [1080, 0],
      [1210, 0],
      [1206, 155],
    ],
    '#fe919c',
  )
  for (const [, x, y] of nodes) {
    const xx = 847 + (x - 400) * 0.89,
      yy = 320 + (y - 310) * 0.96
    stroke(p, 'M' + xx + ' ' + yy + ' Q' + xx + ' 310 838 310', 2)
  }
  for (const [id, x, y] of nodes) {
    const xx = 847 + (x - 400) * 0.89,
      yy = 320 + (y - 310) * 0.96
    scrap(p, xx - 51, yy - 45, 102, 90, apps[id].color, id.length % 2 === 0)
    p.drawImage(await drawIcon(id), xx - 24, yy - 24, 48, 48)
  }
  p.drawImage(monitor, 694, 170, 303, 303)
  sparkle(p, 1066, 117, 14)
  sparkle(p, 632, 482, 20, '#ffdd4a')
  scrap(p, 47, 329, 435, 94, '#ffdd4a')
  function line(s: string, y: number, size: number, weight: number, font = 'Bricolage') {
    p.font = weight + ' ' + size + 'px "' + font + '"'
    type(p, s, 54 + p.measureText(s).width / 2, y, size, ink, weight, font)
  }
  line('// ETHAN SK', 120, 26, 500, 'IBM Plex Mono')
  line(first, 229, 121, 800)
  line(second, 346, 121, 800)
  line('How the apps work together', 489, 30, 570, 'Inter')
  save(cover, c.toBuffer('image/jpeg', 96))
}
