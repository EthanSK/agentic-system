// npm run build produces the complete Pages site. Only docs/ is served. — GPT-6.3 Astra
import { readFileSync, writeFileSync, copyFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { fingerprint, crunchHash } from '../studio/fingerprint.ts'
import { build } from 'esbuild'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { texture } from '../studio/wash.ts'
import { apps, appIds, directoryOrder, featuredApps, colours, groups } from '../src/apps.ts'
import artwork from '../src/artwork.json' with { type: 'json' }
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
import { fonts, displaySource } from '../studio/typeface.ts'
import { glyph, ink, type } from '../studio/art.ts'
import { map, illustration, emblem, exclamation } from './illustrations.ts'

const read = (s: string) => readFileSync(s, 'utf8')
const save = (s: string, v: string | Buffer) => writeFileSync('docs/' + s, v)
const digest = (s: string) =>
  createHash('sha256')
    .update(readFileSync('docs/' + s))
    .digest('hex')
const stamp = (s: string) => digest(s).slice(0, 10)
const cover = 'media/preview.jpg'
const name = site.name + ' — ' + site.author
const about = site.repositorySummary
const alt = site.name + ' by ' + site.author + ' with a stack of painted blocks suspended in white space.'
const fontTag = `<style>@font-face{font-family:'Agentic Microgramma';src:url("${displaySource}") format("opentype");font-style:normal;font-weight:700;font-display:swap}</style>`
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
const credits = Object.entries(artwork).flatMap(([id, record]) =>
  Object.entries(record).map(([role, item]) => {
    if (digest(item.file) !== item.sha256) throw Error('Refresh app artwork: ' + item.file)
    return apps[id as keyof typeof apps].name + ' (' + role + ') ' + item.source
  }),
)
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
// A paint change must reach the sculpture and social image with the same build. — GPT-6.3 Astra
if (crunchHash() !== read('studio/crunch.sha256').trim()) throw Error('Render the Future poses before building')
const sculptureHash = createHash('sha256')
for (const source of ['studio/assembly.py', 'src/palette.json', 'studio/assembly.png'])
  sculptureHash.update(readFileSync(source))
if (sculptureHash.digest('hex') !== read('studio/assembly.sha256').trim())
  throw Error('Render studio/assembly.py with Blender before building')
// Mid-grey is neutral in overlay mode. Keep the wash lightly textured on small displays. — GPT-6.3 Astra
const paper = createCanvas(416, 416)
const grain = paper.getContext('2d')
grain.fillStyle = '#808080'
grain.fillRect(0, 0, paper.width, paper.height)
grain.globalAlpha = 0.7
grain.drawImage(texture, 0, 0, paper.width, paper.height)
save('media/pigment.webp', paper.toBuffer('image/webp', 85))
const sculpture = await loadImage('studio/assembly.png')
const assembly = createCanvas(sculpture.width, sculpture.height)
assembly.getContext('2d').drawImage(sculpture, 0, 0)
save('media/assembly.webp', assembly.toBuffer('image/webp', 96))
save('brand.svg', emblem)
// Export the original masthead drawing on a transparent canvas. The separate
// FUTURE! caption uses the site's existing lettering. — GPT-6.3 Astra
const drawing = await loadImage('src/squidward.svg')
const cameo = createCanvas(drawing.width, drawing.height)
cameo.getContext('2d').drawImage(drawing, 0, 0)
const cameoFile = 'media/squidward.png'
save(cameoFile, cameo.toBuffer('image/png'))
for (const [pkg, filename, , label] of fonts)
  copyFileSync('node_modules/' + pkg + '/files/' + filename + '.woff2', 'docs/' + label + '.woff2')
save(
  'notices.txt',
  [
    'LICENSING.md',
    'LICENSE',
    'studio/some-time-later.LICENSE',
    ...['three', 'lucide-static', '@primer/octicons', ...fonts.map((f) => f[0])].map(
      (pkg) => 'node_modules/' + pkg + '/LICENSE',
    ),
  ]
    .map((path) => path.replace('node_modules/', '') + '\n\n' + read(path))
    .concat('App icons and social cards\n\n' + credits.join('\n'))
    .join('\n\n'),
)
save('.nojekyll', '')
save('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + site.url + 'sitemap.xml\n')
save(
  'sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${site.url}</loc></url></urlset>`,
)
await socialCard()
// Keep Three.js and the exported mesh out of the directory's initial script. — GPT-6.3 Astra
await build({
  entryPoints: ['src/orbit.ts'],
  bundle: true,
  format: 'esm',
  outfile: 'docs/orbit.js',
  // Encode the multi-line Three.js shaders as strings, preserving their exact whitespace. — GPT-6.3 Astra
  supported: { 'template-literal': false },
  minify: true,
  legalComments: 'none',
  target: 'es2022',
})
await build({
  entryPoints: ['src/main.ts'],
  bundle: true,
  format: 'esm',
  outfile: 'docs/site.js',
  minify: true,
  target: 'es2022',
})
const swatches = Object.entries(colours)
  .map(([key, value]) => '  --' + key + ': ' + value + ';')
  .join('\n')
save(
  'site.css',
  [
    `@font-face{font-family:'Some Time Later';src:url('some-time-later.woff2?v=${stamp('some-time-later.woff2')}') format('woff2');font-display:swap}`,
    ':root {',
    swatches,
    '  --wash: url("media/pigment.webp?v=' + stamp('media/pigment.webp') + '");',
    '}',
    read('src/style.css'),
  ].join('\n'),
)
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
 <link rel="icon" href="brand.svg?v=${stamp('brand.svg')}" type="image/svg+xml"><link rel="preload" href="${displaySource}" as="font" type="font/otf" crossorigin>${fontTag}<link rel="preload" as="font" type="font/woff2" href="michroma.woff2" crossorigin>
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
 <main><section class="intro" id="overview" aria-labelledby="site-name"><div class="shell hero">
 <div class="copy"><div class="credit-line"><a class="byline" href="${site.setup}" data-tip="Explore Ethan’s desk and hardware"><i></i>${site.author}<span> / </span> <b>Personal setup</b></a>
 <figure class="cameo"><img src="${cameoFile}?v=${stamp(cameoFile)}" alt="Squidward mid-crunch" width="${cameo.width}" height="${cameo.height}"><figcaption>${exclamation}</figcaption></figure></div>
 <h1 id="site-name"><b>${first}</b> <span>${second}</span></h1>
 <p>${site.description}</p>
 <div class="actions"><a class="button primary" href="#video/overview" data-tip="Watch the whole process from dictation to review">${icon('play', 17)} Watch overview <span>${duration('overview')}</span></a>
 <a class="button secondary" href="#apps" data-tip="Browse by task or search the directory">${icon('layout-grid', 18)}Explore apps</a></div>
 </div>${map(stamp('media/assembly.webp'), stamp('media/crunch.webp'), stamp('orbit.js'), stamp('media/paint.webp'))}</div></section>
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
 <p class="sr" role="status" id="count"></p><div class="directory">${directoryOrder.map((id) => directoryCard(id, !featuredApps.includes(id))).join('')}</div>
 <div class="empty" id="empty" hidden>No apps match your search.<button type="button" class="text-button" id="reset">${icon('rotate-ccw', 16)}Reset filters</button></div>
 <button type="button" class="disclose button secondary" id="all-apps" aria-expanded="false">${icon('chevron-down', 18)}Show all ${appIds.length} apps and skills</button></section>
 <section class="shell section" id="videos"><div class="section-top"><h2>Videos</h2></div><div class="films">${videoCards}</div></section>
 <noscript><section class="shell"><h2>Project links</h2>${directoryOrder.map((id) => `<p><a href="${destinations[apps[id].link]}">${apps[id].name}</a></p>`).join('')}${stories.map((s) => `<p><a href="${mediaFile(s.id, 'mp4')}">${s.title}</a></p>`).join('')}</section></noscript>
 </main>
 <footer><div class="shell foot"><span><img src="brand.svg?v=${stamp('brand.svg')}" loading="lazy" alt="" width="30" height="30">${site.name} <small>by ${site.author}</small></span>
 <div><a href="${site.setup}">Ethan’s setup ${icon('arrow-up-right', 14)}</a><a href="${site.source}">GitHub ${icon('arrow-up-right', 14)}</a><a href="notices.txt">Licences</a><a href="#overview" aria-label="Back to top" data-tip="Return to the app map">${icon('arrow-up')}</a></div></div>
 <p class="shell">The examples show how the tools fit together. This guide has no access to your apps, microphone or files.</p></footer>
 <dialog id="detail"></dialog><div id="hint" role="tooltip" hidden></div>
</body></html>`,
)
save(
  '404.html',
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page Not Found · ${site.name}</title>${fontTag}<link rel="stylesheet" href="${site.url}site.css?v=${stamp('site.css')}"></head><body><main class="missing"><img src="${site.url}brand.svg?v=${stamp('brand.svg')}" alt="" width="68" height="68"><h1>Page Not Found</h1><a class="button primary" href="${site.url}">Back to ${site.name}</a></main></body></html>`,
)
console.log('Built', appIds.length, 'tools,', paths.length, 'workflows,', stories.length, 'films')

async function socialCard() {
  const c = createCanvas(1200, 630),
    p = c.getContext('2d')
  p.fillStyle = '#fff'
  p.fillRect(0, 0, 1200, 630)
  p.fillStyle = ink
  p.fillRect(48, 42, 1104, 5)
  function line(label: string, y: number, size: number, weight = 700, font = 'Microgramma', max = 635) {
    p.font = weight + ' ' + size + 'px "' + font + '"'
    type(p, label, 47 + Math.min(max, p.measureText(label).width) / 2, y, size, ink, weight, font, max)
  }
  p.fillStyle = colours.clay
  p.fillRect(49, 93, 28, 28)
  p.font = '500 26px "IBM Plex Mono"'
  const author = site.author.toUpperCase()
  type(p, author, 98 + p.measureText(author).width / 2, 108, 26, ink, 500, 'IBM Plex Mono')
  line(first.toUpperCase(), 245, 113)
  line(second.toUpperCase(), 344, 113)
  line('How the apps work together', 474, 28, 400, 'Michroma')
  p.drawImage(assembly, 678, 72, 498, 498)
  p.fillStyle = ink
  p.fillRect(48, 574, 1104, 5)
  save(cover, c.toBuffer('image/jpeg', 96))
}
