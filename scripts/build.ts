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
  featureColours,
  mediaFile,
  duration,
  destinations,
  timelines,
  escape,
  directoryCard,
  healthNote,
  reviewPanel,
  pointerGuide,
} from '../src/library.ts'
import { fonts, displaySource } from '../studio/typeface.ts'
import { glyph, ink, type } from '../studio/art.ts'
import { map, run, beam, exclamation } from './illustrations.ts'
import { brand } from './brand.ts'
import { footer } from './credits.ts'

const read = (s: string) => readFileSync(s, 'utf8')
const save = (s: string, v: string | Buffer) => writeFileSync('docs/' + s, v)
const digest = (s: string) =>
  createHash('sha256')
    .update(readFileSync('docs/' + s))
    .digest('hex')
const stamp = (s: string) => digest(s).slice(0, 10)
save('footer.js', footer())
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
// Photographs come from Ethan’s setup site. Keep their own size, so nothing moves as they load.
async function photo(file: string) {
  const path = 'media/' + file
  if (!existsSync('docs/' + path)) throw Error('Add docs/' + path + ' before building')
  const { width, height } = await loadImage('docs/' + path)
  return `src="${path}?v=${stamp(path)}" width="${width}" height="${height}"`
}
const head = await photo('ethan-head.png')
// Two parts of the desk that this setup leans on, with a link to build each one.
const hardware = [
  {
    photo: await photo('modmic-setup.webp'),
    alt: `${site.author} at his desk with a ModMic on the boom of the headset around his neck`,
    paint: colours.peach,
    title: 'A mic that swivels out of the way',
    text: 'The Antlion ModMic Wireless sits on the boom of an EPOS IMPACT 500 headset. Tape holds the magnet in place, leaving the mic free to turn towards your mouth.',
    link: site.setup + '#microphone',
    action: 'See how the mic attaches',
    tip: `See how the mic rotates on ${site.author}’s headset`,
  },
  {
    photo: await photo('mouse-setup.webp'),
    alt: 'A thumb on the numbered side buttons of a gaming mouse',
    paint: colours.lemon,
    title: 'The same controls in either hand',
    text: 'The Razer Naga on the left and Corsair Scimitar on the right mirror each other’s twelve thumb buttons. Press the top button to dictate. In VS Code, 5 goes back one change and 8 goes forward.',
    link: destinations[apps.mouse.link],
    action: 'Set up Agentic Mouse',
    tip: 'See the thumb controls on the Agentic Mouse site',
  },
]
  .map(
    (item) =>
      `<a class="gear-card" href="${item.link}" data-tip="${item.tip}" style="--tint:${item.paint}"><span class="shot"><img ${item.photo} alt="${item.alt}" fetchpriority="low"></span><span class="gear-info"><strong>${item.title}</strong><span>${item.text}</span><b>${item.action} ${icon('arrow-up-right', 18)}</b></span></a>`,
  )
  .join('')
const leads = features.map((s) => run(s, featureColours[s.id])).join('')
const others = paths
  .filter((s) => !features.includes(s))
  .map((s) => run(s))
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
 <div class="film-info"><h3>${s.title}</h3><p>${s.summary}</p></div></a>`,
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
const emblem = await brand()
save('brand.svg', emblem.svg)
save('favicon.png', emblem.favicon)
save('touch-icon.png', emblem.touch)
const mosaic = `<img class="mosaic" src="brand.svg?v=${stamp('brand.svg')}" alt="" width="${emblem.width}" height="${emblem.height}">`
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
 <link rel="icon" href="favicon.png?v=${stamp('favicon.png')}" type="image/png" sizes="96x96"><link rel="apple-touch-icon" href="touch-icon.png?v=${stamp('touch-icon.png')}"><link rel="preload" href="${displaySource}" as="font" type="font/otf" crossorigin>${fontTag}<link rel="preload" as="font" type="font/woff2" href="michroma.woff2" crossorigin>
 <link rel="stylesheet" href="site.css?v=${stamp('site.css')}"><script type="module" src="site.js?v=${stamp('site.js')}"></script>
</head><body>
 <a class="skip" href="#workflows" data-tip="Skip the introduction and map">Skip to workflows</a>
 <svg class="sprites" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${symbols}</svg>
 <header><div class="nav-bar">
 <a class="brand" href="#overview" data-tip="Return to the map">${mosaic}${site.name}</a>
 <nav aria-label="Main" id="nav">
 <a href="#overview" aria-current="location" data-tip="Explore the app map and connections">Overview</a>
 <a href="#workflows" data-tip="Follow a task step by step">Workflows</a>
 <a href="#apps" data-tip="Browse ${appIds.length} apps, skills and tools">Apps</a>
 <a href="#hardware" data-tip="See the microphone mount, mouse buttons and pointer colours">Hardware</a>
 <a href="#videos" data-tip="Watch ${stories.length} narrated walkthroughs">Videos</a>
 </nav><div class="tools">
 <a href="#search" class="search-button" aria-label="Search apps and workflows" data-tip="Search the whole site (/)">${icon('search', 21)}</a>
 <a class="github" href="${site.source}" data-tip="Website source and video scripts" aria-label="GitHub repository">${mark}<span>GitHub</span>${icon('arrow-up-right', 15)}</a>
 <button type="button" class="menu" id="menu" aria-controls="nav" aria-expanded="false" aria-label="Menu">${icon('menu', 24)}</button>
 </div></div></header>
 <main><section class="intro" id="overview" aria-labelledby="site-name">
 <div class="copy">${beam(
   `<h1 id="site-name"><b>${first}</b> <span>${second}</span></h1>`,
   `<figure class="cameo"><img src="${cameoFile}?v=${stamp(cameoFile)}" alt="Squidward mid-crunch" width="${cameo.width}" height="${cameo.height}"><figcaption>${exclamation}</figcaption></figure>`,
 )}</div>
 <div class="stage"><div class="intro-text"><p class="lede">${site.tagline}</p>
 <p class="pitch">Point at your screen and say what you want. One press with <a href="#app/mouse">${apps.mouse.name}</a> starts <a href="#app/flow">${apps.flow.name}</a>, which pairs your words with the text or screenshots you share.</p></div>
 <div class="actions"><a class="button primary" href="#video/overview" data-tip="See how the apps work together">${icon('play', 18)}Watch overview <span>${duration('overview')}</span></a>
 <a class="button secondary" href="#apps" data-tip="Browse by task or search the directory">${icon('layout-grid', 18)}Explore apps</a></div>
 ${map(stamp('media/assembly.webp'), stamp('media/crunch.webp'), stamp('orbit.js'), stamp('media/paint.webp'))}
 <a class="head" href="${site.setup}" data-tip="Explore ${site.author}’s desk and hardware"><img ${head} alt=""><span>${site.setupName} ${icon('arrow-up-right', 15)}</span></a>
 </div></section>
 <section id="workflows" class="section"><div class="sign right">${beam('<h2>Workflows</h2>')}<p>Start with the overview. Pick an app icon to see where else you can use it.</p></div>
 <div class="runs">${leads}</div>
 <button type="button" class="bar" data-tip="Show the complete list of tasks" id="more" aria-controls="more-workflows" aria-expanded="false">View all ${paths.length} workflows ${icon('arrow-right', 24)}</button>
 <div class="runs" id="more-workflows" hidden>${others}</div>
 ${reviewPanel()}
 <p class="sr" role="status" id="trace-status"></p><div class="trace" id="trace" hidden></div>
 </section>
 <section id="apps" class="section"><div class="sign left">${beam('<h2>Apps &amp; Skills</h2>')}
 <label class="field">${icon('search', 18)}<input id="filter" type="search" autocomplete="off" aria-label="Search apps and skills" placeholder="Find an app or task…" data-tip="Try “rewind”, “microphone” or “review”"></label></div>
 <div class="filters" aria-label="Filter by category" role="group">${['All', ...groups].map((g) => `<button type="button" aria-pressed="${g === 'All'}" data-group="${escape(g)}">${escape(g)} <span>${g === 'All' ? appIds.length : appIds.filter((id) => apps[id].group === g).length}</span></button>`).join('')}</div>
 <p class="sr" role="status" id="count"></p><div class="directory">${directoryOrder.map((id) => directoryCard(id, !featuredApps.includes(id))).join('')}</div>
 <div class="empty" id="empty" hidden>No apps match your search.<button type="button" class="text-button" id="reset">${icon('rotate-ccw', 16)}Reset filters</button></div>
 <button type="button" class="bar" id="all-apps" aria-expanded="false">Show all ${appIds.length} apps and skills ${icon('chevron-down', 24)}</button>
 <aside id="daily-health-check">${healthNote()}</aside></section>
 <section class="section" id="hardware"><div class="sign right">${beam('<h2>Hardware</h2>')}<p>How the mic attaches, what the mouse buttons do and how to change your pointer colours.</p></div>
 <div class="gear">${hardware}</div>
 ${pointerGuide()}</section>
 <section class="section" id="videos"><div class="sign left">${beam('<h2>Videos</h2>')}<p>See how the apps work together, then explore voice calls, testing and review. Each video has captions and a transcript.</p></div><div class="films">${videoCards}</div></section>
 <noscript><section class="plain-links"><h2>Project links</h2>${directoryOrder.map((id) => `<p><a href="${destinations[apps[id].link]}">${apps[id].name}</a></p>`).join('')}${stories.map((s) => `<p><a href="${mediaFile(s.id, 'mp4')}">${s.title}</a></p>`).join('')}</section></noscript>
 </main>
 <footer><div class="foot"><p class="sign-off">${mosaic}<span>${site.name} <small>by ${site.author}</small></span></p>
 <div><a href="${site.setup}">${site.setupName} ${icon('arrow-up-right', 14)}</a><a href="${site.source}">GitHub ${icon('arrow-up-right', 14)}</a><a href="notices.txt">Licences</a><a href="#overview" aria-label="Back to top" data-tip="Return to the app map">${icon('arrow-up')}</a></div></div>
 <p>These are worked examples. This site can’t access your apps, microphone or files.</p><div data-ethan-footer></div><script defer src="footer.js"></script></footer>
 <dialog id="detail"></dialog><div id="hint" role="tooltip" hidden></div>
</body></html>`,
)
save(
  '404.html',
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Page Not Found · ${site.name}</title>${fontTag}<link rel="stylesheet" href="${site.url}site.css?v=${stamp('site.css')}"></head><body><main class="missing"><img src="${site.url}brand.svg?v=${stamp('brand.svg')}" alt="" width="${emblem.width}" height="${emblem.height}"><h1>Page Not Found</h1><a class="button primary" href="${site.url}">Back to ${site.name}</a></main></body></html>`,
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
  // Reuse the site’s own icon mosaic and tagline on shared links.
  p.drawImage(await loadImage(emblem.favicon), 48, 72, 72, 72)
  p.font = '500 26px "IBM Plex Mono"'
  const author = site.author.toUpperCase()
  type(p, author, 139 + p.measureText(author).width / 2, 108, 26, ink, 500, 'IBM Plex Mono')
  line(first.toUpperCase(), 245, 113)
  line(second.toUpperCase(), 344, 113)
  const words = site.tagline.split(' ')
  p.font = '400 30px "Michroma"'
  let part = ''
  let y = 453
  for (const word of words) {
    const next = part ? part + ' ' + word : word
    if (p.measureText(next).width > 620 && part) {
      line(part, y, 30, 400, 'Michroma')
      part = word
      y += 42
    } else part = next
  }
  line(part, y, 30, 400, 'Michroma')
  p.drawImage(assembly, 678, 72, 498, 498)
  p.fillStyle = ink
  p.fillRect(48, 574, 1104, 5)
  save(cover, c.toBuffer('image/jpeg', 96))
}
