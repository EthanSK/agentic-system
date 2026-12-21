// The static page already contains the directory. This layer adds search, the map and shareable details. — GPT-6.3 Astra
import { rotation } from './rotate.ts'
import { lineAt } from './map.ts'
import { handoffsFor, otherEnd } from './connections.ts'
import poses from './crunch.json' with { type: 'json' }
import { apps, appIds, featuredApps, foreground, isAppId } from './apps.ts'
import type { AppId } from './apps.ts'
import type { Story } from './stories.ts'
import {
  features,
  paths,
  site,
  mediaFile,
  icon,
  clock,
  connections,
  destinations,
  directoryCard,
  projectImage,
  appLink,
  tile,
  pathway,
  results,
  appNameRank,
  related,
  timelines,
  duration,
} from './library.ts'

function get<T extends HTMLElement = HTMLElement>(selector: string, scope: ParentNode = document): T {
  const el = scope.querySelector<T>(selector)
  if (!el) throw Error('Missing element ' + selector)
  return el
}
const panel = get<HTMLDialogElement>('#detail')
const nav = get('#nav'),
  menu = get('#menu'),
  hint = get('#hint')
const rootTitle = document.title
type View = { hash: string; scroll: number; focus: number; seconds: number; query: string; expanded: boolean }
const savedViews = new Map<number, View>()
const session = String(Date.now())
const depth = (): number => (history.state?.token === session ? history.state.depth : 0)
let closing = false
let initialFocus: HTMLElement | null = null
let currentHash = ''
const modalPath = (url: string) => /^#(app\/|workflow\/|video\/|search$)/.test(url)
const controls = 'a[href],button,summary,input'
const menuOpen = (open: boolean) => {
  menu.dataset.tip = open ? 'Hide the navigation menu' : 'Choose a section of the site'
  menu.setAttribute('aria-expanded', String(open))
  nav.classList.toggle('expanded', open)
  menu.innerHTML = icon(open ? 'x' : 'menu', 24)
}
function show(hash: string, restore?: View, autoplay = false) {
  hint.hidden = true
  const [part, id, step] = hash.slice(1).split('/')
  const story = paths.find((s) => s.id === id)
  const index = story ? stepIndex(story, step) : 0
  const appKey = part === 'app' && isAppId(id) ? id : null
  const valid =
    appKey !== null || part === 'search' || (story && (part === 'workflow' || (part === 'video' && story.film)))
  panel.querySelector('video')?.pause()
  if (!valid) {
    if (panel.open) panel.close()
    document.title = rootTitle
    currentHash = ''
    document.body.classList.remove('viewing')
    if (initialFocus?.isConnected) initialFocus.focus({ preventScroll: true })
    initialFocus = null
    panel.removeAttribute('aria-labelledby')
    panel.replaceChildren()
    return
  }
  currentHash = hash
  const heading = appKey ? apps[appKey].name : (story?.title ?? 'Search')
  document.title = heading + ' · ' + site.name
  const bar = `<div class="dialog-bar">${depth() > 1 || (depth() === 1 && history.state?.direct) ? '<button type="button" id="back" class="plain" data-tip="Return to the previous view">' + icon('arrow-left', 17) + ' Back</button>' : '<span class="kicker">' + (part === 'search' ? site.name : part === 'app' ? 'Apps &amp; Skills' : part === 'workflow' ? 'Workflows' : 'Videos') + '</span>'}
 <div>${part === 'search' ? '' : `<button type="button" id="copy" class="plain" data-tip="Copy a link to this ${part === 'workflow' ? 'step' : part === 'video' ? 'chapter' : part}">${icon('copy', 16)}<span>Copy link</span></button>`}
 <button type="button" class="close" data-close aria-label="Close" data-tip="Close this view (Esc)">${icon('x', 20)}</button></div></div>`
  panel.className = part
  let body = ''
  if (appKey) body = appView(appKey)
  else if (story && part === 'workflow') body = walkthrough(story, index)
  else if (story && part === 'video') body = movie(story)
  else
    body = `<h2 id="detail-title">Search</h2><label class="field">${icon('search', 20)}<input type="search" placeholder="Search apps, tasks and videos…" aria-label="Search apps, tasks and videos" id="query" autocomplete="off"></label><div id="matches"></div>`
  panel.setAttribute('aria-labelledby', 'detail-title')
  panel.innerHTML = bar + '<div class="dialog-content">' + body + '</div>'
  if (!panel.open) {
    document.body.classList.add('viewing')
    panel.showModal()
  }
  if (part === 'search') setupSearch(restore?.query ?? '')
  if (story && part === 'video')
    setupPlayer(story, restore?.seconds ?? timelines[story.id].starts[index], autoplay)
  if (restore?.expanded) panel.querySelector('details')?.setAttribute('open', '')
  reserveStep()
  const title = get('#detail-title')
  title.tabIndex = -1
  const focus = restore ? panel.querySelectorAll<HTMLElement>(controls)[restore.focus] : null
  const target = focus ?? panel.querySelector<HTMLInputElement>('#query') ?? title
  target.focus({ preventScroll: true })
  panel.scrollTop = restore?.scroll ?? 0
}
const paint = (id: AppId) => `style="--tint:${apps[id].color};--face:${foreground(apps[id].color)}"`
// Some apps come with a smaller helper. Introduce it near the top, with its own links. — Claude Opus 5.6
const helpers: Partial<Record<AppId, AppId>> = { flow: 'media' }
function helperView(id: AppId, helper: AppId) {
  const { name, kind, link } = apps[helper]
  const handoff = handoffsFor(helper).find((h) => otherEnd(h, helper) === id)
  return `<section class="helper" ${paint(helper)} aria-label="${name}"><a class="helper-name" href="#app/${helper}">${tile(helper)}<span><small>${kind}</small><strong>${name}</strong></span></a>
 <p>${handoff?.text ?? apps[helper].summary}</p>
 <div class="helper-links"><a class="text-button" href="#app/${helper}">${icon('book-open', 17)} How it works</a><a class="text-button" href="${destinations[link]}" target="_blank" rel="noopener noreferrer" data-tip="See every Agent Flow companion on GitHub">${icon('arrow-up-right', 17)} Companions on GitHub</a></div></section>`
}
function appView(id: AppId) {
  const a = apps[id],
    url = destinations[a.link]
  const routeList = related(id)
  const helper = helpers[id]
  const direct = handoffsFor(id).filter((h) => otherEnd(h, id) !== helper)
  const known = new Set([helper, ...direct.map((h) => otherEnd(h, id))])
  const alongside = connections(id).filter((peer) => !known.has(peer))
  const card = projectImage(id, 'card')
  const label = url.includes('github.com/')
    ? 'Project on GitHub'
    : url.includes('marketplace.')
      ? 'VS Code Marketplace'
      : 'Project website'
  const visit = `<a class="visit" href="${url}" target="_blank" rel="noopener noreferrer" data-tip="Open the public project in a new tab">${card}<span class="text-button">${icon('arrow-up-right', 17)} ${label}</span></a>`
  return `<div class="app-intro" ${paint(id)}><div><div class="app-head">${tile(id)}<div><p class="eyebrow">${a.group} / ${a.kind}</p>
 <h2 id="detail-title">${a.name}</h2></div></div>
 <p class="summary">${a.summary}</p></div>${card ? visit : ''}</div>
 <p class="use">${a.use}</p>
 ${helper ? helperView(id, helper) : ''}
 <div class="excerpt"><b>Example</b><p>${a.example}</p></div>
 ${card ? '' : visit}
 ${direct.length ? `<h3>Connects Directly To</h3><div class="handoffs">${direct.map((h) => handoffView(otherEnd(h, id), h.text)).join('')}</div>` : ''}
 <h3>Workflows with ${a.name}</h3>${routeList.map((s) => pathway(s, id)).join('')}
 ${alongside.length ? `<h3>Also in Those Workflows</h3><div class="chips">${alongside.map(appLink).join('')}</div>` : ''}`
}
const handoffView = (peer: AppId, text: string) =>
  `<a class="handoff" href="#app/${peer}">${tile(peer)}<span><strong>${apps[peer].name}</strong><small>${text}</small></span></a>`
const stepIndex = (story: Story, step?: string) =>
  Math.max(0, Math.min(story.steps.length - 1, Math.trunc(Number(step) || 1) - 1))
function stepView(story: Story, index: number) {
  const step = story.steps[index]
  return `<div class="scene" ${paint(step.app)}><div class="example">${step.example}</div></div>
 <div class="step-head"><span class="eyebrow">Step ${index + 1} of ${story.steps.length}</span>${appLink(step.app)}</div>
 <h3>${step.title}</h3><p>${step.text}</p>
 <details><summary>${icon('book-open', 17)} More detail ${icon('chevron-down', 16)}</summary><p>${step.detail}</p></details>`
}
// Previous and Next stay where they are. Only their targets change.
function stepLinks(story: Story, index: number) {
  const link = (to: number, html: string, tip = story.steps[to].title) => ({
    href: '#workflow/' + story.id + '/' + (to + 1),
    html,
    tip,
  })
  return [
    link(Math.max(0, index - 1), icon('chevron-left', 17) + 'Previous'),
    index === story.steps.length - 1
      ? link(0, icon('rotate-ccw', 16) + 'Start again', 'Return to the first step')
      : link(index + 1, 'Next step' + icon('arrow-right', 17)),
  ]
}
function walkthrough(story: Story, index: number) {
  const href = '#workflow/' + story.id + '/'
  const [previous, next] = stepLinks(story, index)
  return `<div class="section-top"><span class="eyebrow">Workflow</span>${story.film ? `<a href="#video/${story.id}/${index + 1}" id="watch" class="text-button" data-tip="Watch from this step">${icon('play', 14)} Watch video · ${duration(story.id)}</a>` : ''}</div>
 <h2 id="detail-title">${story.title}</h2><p>${story.summary}</p>
 <div class="steps" role="group" aria-label="Workflow steps">${story.steps.map((s, i) => `<a data-step href="${href}${i + 1}" aria-label="${apps[s.app].name}, step ${i + 1}, ${s.title}" ${index === i ? 'aria-current="step"' : ''} data-tip="${s.title}">${tile(s.app)}<span>${apps[s.app].name}</span></a>`).join('')}</div>
 <div class="step">${stepView(story, index)}</div><p class="sr" role="status" id="step-status"></p>
 <div class="page-actions"><a id="previous" class="plain" data-step href="${previous.href}" data-tip="${previous.tip}"${index ? '' : ' hidden'}>${previous.html}</a>
 <a id="next" class="button primary compact" data-step href="${next.href}" data-tip="${next.tip}">${next.html}</a></div>`
}
// Reserve room for the longest step. The buttons and the scroll position then stay
// put as you move through a workflow, with the detail open or closed. — Claude Opus 5.6
function reserveStep() {
  const [part, id] = currentHash.slice(1).split('/')
  const story = part === 'workflow' ? paths.find((s) => s.id === id) : undefined
  const box = panel.querySelector<HTMLElement>('.step')
  if (!story || !box) return
  const open = !!box.querySelector('details[open]')
  const probe = box.cloneNode(false) as HTMLElement
  probe.style.cssText = 'position:absolute;visibility:hidden;width:' + box.getBoundingClientRect().width + 'px'
  box.before(probe)
  let tallest = 0
  for (const index of story.steps.keys()) {
    probe.innerHTML = stepView(story, index)
    get<HTMLDetailsElement>('details', probe).open = open
    tallest = Math.max(tallest, probe.offsetHeight)
  }
  probe.remove()
  box.style.minHeight = tallest + 'px'
}
// Swap one step for another inside the open workflow. Nothing else is rebuilt.
function turnStep(story: Story, index: number) {
  const box = get('.step', panel)
  const active = document.activeElement
  const inside = box.contains(active)
  const expanded = !!box.querySelector('details[open]')
  const position = panel.scrollTop
  box.innerHTML = stepView(story, index)
  get<HTMLDetailsElement>('details', box).open = expanded
  const strip = Array.from(panel.querySelectorAll<HTMLElement>('.steps a'))
  for (const [i, link] of strip.entries()) {
    if (i === index) link.setAttribute('aria-current', 'step')
    else link.removeAttribute('aria-current')
  }
  const buttons = ['#previous', '#next'].map((id) => get<HTMLAnchorElement>(id, panel))
  for (const [i, { href, tip, html }] of stepLinks(story, index).entries()) {
    buttons[i].setAttribute('href', href)
    buttons[i].dataset.tip = tip
    buttons[i].innerHTML = html
  }
  const [previous, next] = buttons
  previous.hidden = index === 0
  panel.querySelector('#watch')?.setAttribute('href', '#video/' + story.id + '/' + (index + 1))
  get('span', get('#copy', panel)).textContent = 'Copy link'
  get('#step-status').textContent =
    'Step ' + (index + 1) + ' of ' + story.steps.length + '. ' + story.steps[index].title
  // Leave focus on the control that was used, unless this step has replaced or hidden it.
  if (active instanceof HTMLElement && strip.includes(active)) strip[index].focus({ preventScroll: true })
  else if (active === previous && previous.hidden) next.focus({ preventScroll: true })
  else if (inside) {
    const title = get('h3', box)
    title.tabIndex = -1
    title.focus({ preventScroll: true })
  }
  panel.scrollTop = position
}
function movie(s: Story) {
  return `<h2 id="detail-title">${s.title}</h2><div class="movie"><div>
 <video controls playsinline preload="metadata" poster="${mediaFile(s.id, 'webp')}" aria-label="${s.title}" src="${mediaFile(s.id, 'mp4')}"><track label="English" srclang="en" kind="captions" src="${mediaFile(s.id, 'vtt')}"></video>
 <p id="media-error" hidden>Video unavailable. <a class="text-button" href="#workflow/${s.id}">Read the walkthrough</a></p>
 <p>${s.summary}</p></div>
 <div class="contents"><div class="section-top"><h3>Chapters</h3><a href="#workflow/${s.id}" id="read-step" data-tip="Read the current chapter in detail" class="text-button">${icon('route', 16)}Step by step</a></div>
 <div class="chapters">${s.steps.map((t, i) => `<button type="button" data-seek="${i}" data-tip="Play from ${apps[t.app].name}"><span>${clock(timelines[s.id].starts[i])}</span><b>${t.title}</b>${icon('play', 14)}</button>`).join('')}</div></div></div>
 <details class="transcript"><summary>${icon('list', 18)}Transcript ${icon('chevron-down', 16)}</summary>${s.steps.map((t, i) => `<p><button type="button" data-seek="${i}">${clock(timelines[s.id].starts[i])}</button> ${t.text}</p>`).join('')}</details>
 <div class="chips">${[...new Set(s.steps.map((st) => st.app))].map(appLink).join('')}</div>`
}
function setupPlayer(s: Story, at: number, autoplay: boolean) {
  const video = get<HTMLVideoElement>('video', panel)
  const times = timelines[s.id].starts
  const readStep = get<HTMLAnchorElement>('#read-step', panel)
  const buttons = panel.querySelectorAll<HTMLButtonElement>('[data-seek]')
  function update() {
    if (!panel.contains(video)) return
    const current = Math.max(
      0,
      times.findLastIndex((t) => video.currentTime + 0.01 >= t),
    )
    const link = '#workflow/' + s.id + '/' + (current + 1)
    if (readStep.hash !== link) {
      readStep.href = link
      get('span', get('#copy', panel)).textContent = 'Copy link'
    }
    for (const b of buttons)
      b.setAttribute('aria-current', Number(b.dataset.seek) === current ? 'time' : 'false')
  }
  const play = () =>
    video.play().catch(() => {
      if (video.error && panel.contains(video)) get('#media-error').hidden = false
    })
  video.addEventListener('timeupdate', update)
  video.addEventListener('error', () => {
    if (panel.contains(video)) get('#media-error').hidden = false
  })
  if (at > 0) video.currentTime = at
  update()
  if (autoplay) void play()
  buttons.forEach(
    (b) =>
      (b.onclick = () => {
        video.currentTime = times[Number(b.dataset.seek)]
        update()
        void play()
        if (video.getBoundingClientRect().top < panel.getBoundingClientRect().top + 36) panel.scrollTop = 0
      }),
  )
}
function setupSearch(query: string) {
  const input = get<HTMLInputElement>('#query')
  const box = get('#matches')
  input.value = query
  function find() {
    const { found, journeys } = results(input.value, 'All')
    const term = input.value.trim()
    const display = term ? found : featuredApps
    const workflows = term ? journeys : features
    const tasks = workflows.length
      ? '<h3>Workflows &amp; Videos</h3>' + workflows.map((s) => pathway(s)).join('')
      : ''
    const tools = display.length
      ? '<h3>Apps &amp; Skills</h3>' + display.map((id) => directoryCard(id)).join('')
      : ''
    const named = display.length && appNameRank(display[0], term) < 2
    box.innerHTML =
      (named ? tools + tasks : tasks + tools) ||
      '<p role="status">No results. Try an app name or a task like “dictation”.</p>'
    decorate(box)
  }
  input.oninput = find
  find()
}
function setupDirectory() {
  const filter = get<HTMLInputElement>('#filter')
  const all = get('#all-apps')
  const directory = get('.directory')
  const cards = new Map(
    Array.from(directory.querySelectorAll<HTMLElement>('[data-id]'), (card) => [
      card.dataset.id as AppId,
      card,
    ]),
  )
  const categories = document.querySelectorAll<HTMLButtonElement>('[data-group]')
  let group = 'All',
    expanded = false
  function refilter() {
    const { found } = results(filter.value, group)
    const canExpand = group === 'All' && !filter.value.trim()
    const visible = canExpand && !expanded ? featuredApps : found
    const set = new Set(visible)
    for (const [id, card] of cards) card.hidden = !set.has(id)
    // Move the existing links so the keyboard follows the visible search order.
    const ordered = visible.map((id) => cards.get(id)!)
    if (ordered.some((card, index) => directory.children[index] !== card)) directory.prepend(...ordered)
    get('#count').textContent = visible.length + ' results shown'
    get('#empty').hidden = found.length > 0
    all.hidden = !canExpand
    all.setAttribute('aria-expanded', String(expanded))
    all.innerHTML =
      (expanded ? 'Show fewer ' : 'Show all ' + appIds.length + ' apps and skills ') +
      icon(expanded ? 'arrow-up' : 'chevron-down', 24)
    all.dataset.tip = expanded ? 'Show frequently used apps and skills' : 'Include all categories in one list'
    for (const b of categories) {
      b.setAttribute('aria-pressed', String(b.dataset.group === group))
      b.dataset.tip =
        b.dataset.group === 'All' ? 'Include every category' : 'Only show tools in ' + b.dataset.group
    }
  }
  filter.oninput = refilter
  all.onclick = () => {
    expanded = !expanded
    refilter()
    if (!expanded) get('#apps').scrollIntoView()
    else directory.querySelectorAll<HTMLElement>('.directory-card')[featuredApps.length]?.focus()
  }
  categories.forEach(
    (c) =>
      (c.onclick = () => {
        group = c.dataset.group ?? 'All'
        expanded = false
        refilter()
      }),
  )
  get('#reset').onclick = () => {
    filter.value = ''
    group = 'All'
    expanded = false
    refilter()
    filter.focus()
  }
  refilter()
}
// Pointing at an app paints it in every workflow. Pressing it keeps the trace,
// brings in the matching workflows from the full list and fades the rest.
function setupRuns() {
  const section = get('#workflows'),
    more = get('#more'),
    others = get('#more-workflows'),
    bar = get('#trace'),
    status = get('#trace-status')
  const runs = Array.from(section.querySelectorAll<HTMLElement>('.run'))
  const blocks = Array.from(section.querySelectorAll<HTMLButtonElement>('[data-app]'))
  let expanded = false,
    traced: AppId | null = null,
    source: HTMLElement = more
  function render() {
    section.classList.toggle('tracing', traced !== null)
    let matches = 0,
      extra = expanded
    for (const run of runs) {
      const uses = traced !== null && run.dataset.apps!.split(' ').includes(traced)
      run.classList.toggle('uses', uses)
      matches += Number(uses)
      if (!others.contains(run)) continue
      run.hidden = !expanded && !uses
      extra ||= uses
    }
    others.hidden = !extra
    for (const block of blocks) {
      const on = block.dataset.app === traced
      block.setAttribute('aria-pressed', String(on))
      block.dataset.tip = on
        ? 'Clear the highlighted app'
        : 'Trace ' + apps[block.dataset.app as AppId].name + ' through the workflows'
    }
    more.setAttribute('aria-expanded', String(expanded))
    more.dataset.tip = expanded
      ? 'Keep the workflows shown first'
      : 'Include all ' + paths.length + ' workflows'
    more.innerHTML =
      (expanded ? 'Show fewer ' : 'View all ' + paths.length + ' workflows ') +
      icon(expanded ? 'arrow-up' : 'arrow-right', 24)
    bar.hidden = traced === null
    if (traced === null) {
      status.textContent = ''
      bar.replaceChildren()
      return
    }
    const { name } = apps[traced]
    const total = `in ${matches} of ${paths.length} workflows`
    status.textContent = name + ' ' + total
    bar.innerHTML = `${tile(traced)}<p><b>${name}</b> ${total}</p><a href="#app/${traced}" class="text-button">Open app ${icon('arrow-up-right', 17)}</a><button type="button" id="untrace" aria-label="Clear the trace" data-tip="Clear the highlighted app">${icon('x', 22)}</button>`
    decorate(bar)
    get('#untrace', bar).onclick = clear
  }
  // Rows can appear or leave above the app that was pressed. Keep it under the pointer. — Claude Opus 5.6
  function steady(anchor: HTMLElement) {
    const before = anchor.getBoundingClientRect().top
    render()
    if (anchor.closest('[hidden]')) return
    const shift = anchor.getBoundingClientRect().top - before
    if (shift) window.scrollBy({ top: shift, behavior: 'instant' })
  }
  function clear() {
    traced = null
    hint.hidden = true
    steady(source)
    // The block that started the trace may have gone back into the full list.
    const target = source.closest('[hidden]') ? more : source
    target.focus({ preventScroll: target === source })
  }
  const glance = (id?: string) => {
    for (const block of blocks) block.classList.toggle('hit', block.dataset.app === id)
  }
  for (const block of blocks) {
    const id = block.dataset.app as AppId
    block.onclick = () => {
      source = block
      if (traced === id) return clear()
      traced = id
      steady(block)
    }
    block.onmouseenter = block.onfocus = () => glance(id)
    block.onmouseleave = block.onblur = () => glance()
  }
  more.onclick = () => {
    expanded = !expanded
    render()
  }
  section.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && traced) clear()
  })
}
// Ethan’s “Future” easter egg uses the same painted blocks as the map. Load the sheet only on demand. — GPT-6.3 Astra
function setupFuture(map: HTMLElement, still: () => boolean) {
  const trigger = get<HTMLButtonElement>('.power', map)
  const canvas = get<HTMLCanvasElement>('.frames', trigger)
  const spin = rotation(trigger, get<HTMLButtonElement>('#reset-view'), get('.usual'), () => {
    if (!running()) void begin()
  })
  const label = get('.future', trigger)
  const running = () => trigger.getAttribute('aria-pressed') === 'true'
  // Two quick presses put a turned sculpture back. — Claude Opus 5.6
  const pairMs = 260
  let generation = 0,
    request = 0,
    waiting = 0,
    pointer = ''
  const stop = () => {
    clearTimeout(waiting)
    waiting = 0
    if (!running()) return
    generation++
    cancelAnimationFrame(request)
    trigger.setAttribute('aria-pressed', 'false')
    trigger.removeAttribute('aria-busy')
    trigger.dataset.tip = spin.tip
    spin.setPose(0)
    trigger.classList.remove('performing', 'fallback')
    label.hidden = true
    hint.hidden = true
  }
  function reset() {
    stop()
    hint.hidden = true
    if (spin.turned) spin.home()
  }
  trigger.addEventListener('pointerdown', (e) => {
    pointer = e.pointerType
  })
  trigger.addEventListener('pointermove', () => {
    if (waiting && spin.dragging) stop()
  })
  trigger.onclick = (e) => {
    if (waiting && !e.detail) stop()
    // Only pair a tap with a pending tap. Closing FUTURE! or resetting ends the previous gesture.
    if (waiting && e.detail > 0 && spin.turned) return reset()
    if (running()) return stop()
    // Leave time for a second press while the view is turned. The keyboard has Home for that.
    if (e.detail > 0 && spin.turned)
      waiting = window.setTimeout(() => {
        waiting = 0
        void begin()
      }, pairMs)
    else void begin()
  }
  // A mouse can be slower than that and still count as a double-click.
  trigger.addEventListener('dblclick', () => {
    if (pointer === 'mouse') reset()
  })
  async function begin() {
    const token = ++generation
    hint.hidden = true
    trigger.setAttribute('aria-pressed', 'true')
    trigger.dataset.tip = 'Back to the app map'
    trigger.setAttribute('aria-busy', 'true')
    const sheet = new Image()
    sheet.src = trigger.dataset.poses!
    const brush = canvas.getContext('2d')
    try {
      void document.fonts.load('48px "Some Time Later"', label.textContent!).catch(() => {})
      await sheet.decode()
      if (!brush) throw Error('Canvas unavailable')
    } catch {
      if (token !== generation) return
      trigger.removeAttribute('aria-busy')
      trigger.classList.add('fallback')
      label.hidden = false
      label.style.transform = 'none'
      return
    }
    if (token !== generation) return
    trigger.removeAttribute('aria-busy')
    const { columns, rows, tipFrame } = poses
    const lastFrame = columns * rows - 1
    const bendFrames = lastFrame - tipFrame
    const side = sheet.width / columns
    canvas.width = canvas.height = side
    trigger.classList.add('performing')
    let previous = -1
    const pose = (index: number) => {
      if (previous === index) return
      previous = index
      spin.setPose(index)
      brush.clearRect(0, 0, side, side)
      brush.drawImage(
        sheet,
        (index % columns) * side,
        Math.floor(index / columns) * side,
        side,
        side,
        0,
        0,
        side,
        side,
      )
      label.hidden = index < tipFrame
      label.style.transform = 'scale(' + (0.82 + (0.18 * Math.max(0, index - tipFrame)) / bendFrames) + ')'
    }
    if (still()) {
      pose(lastFrame)
      return
    }
    const tipMs = 360,
      cycleMs = 1000,
      repetitions = 3
    const durationMs = tipMs * 2 + repetitions * cycleMs
    // Hold the current pose under the pointer so the visitor can turn it mid-crunch. — GPT-6.3 Astra
    let last = performance.now(),
      t = 0
    const tick = (time: number) => {
      if (!spin.dragging) t += Math.max(0, time - last)
      last = time
      // Keep crunching for as long as the sculpture is held.
      if (spin.holding && t > durationMs - tipMs) t -= cycleMs
      if (t >= durationMs) return stop()
      let index
      if (t < tipMs || t > durationMs - tipMs) index = (tipFrame * Math.min(t, durationMs - t)) / tipMs
      else index = tipFrame + bendFrames * Math.sin((Math.PI * (t - tipMs)) / cycleMs) ** 2
      pose(Math.round(index))
      request = requestAnimationFrame(tick)
    }
    tick(last)
  }
  trigger.addEventListener('blur', stop)
  document.addEventListener('pointerdown', (event) => {
    if (event.target instanceof Node && !trigger.contains(event.target)) stop()
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') stop()
  })
  return stop
}

function setupMap() {
  const motion = get('#motion'),
    map = get('.system'),
    reduced = matchMedia('(prefers-reduced-motion: reduce)')
  let paused = reduced.matches
  try {
    paused = reduced.matches || localStorage.getItem('agentic-system:map-motion') === 'off'
  } catch {}
  const stopFuture = setupFuture(map, () => paused || reduced.matches)
  const apply = () => {
    stopFuture()
    map.classList.toggle('paused', paused)
    motion.innerHTML = icon(paused ? 'play' : 'pause', 14) + (paused ? 'Play' : 'Pause')
    motion.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation')
    motion.dataset.tip = paused ? 'Start movement on the app map' : 'Pause movement on the app map'
  }
  motion.onclick = () => {
    paused = !paused
    apply()
    try {
      localStorage.setItem('agentic-system:map-motion', paused ? 'off' : 'on')
    } catch {}
  }
  reduced.addEventListener('change', () => {
    if (reduced.matches) {
      paused = true
      apply()
    }
  })
  new IntersectionObserver(([entry]) => {
    map.classList.toggle('away', !entry.isIntersecting)
    if (!entry.isIntersecting) stopFuture()
  }).observe(map)
  document.addEventListener('visibilitychange', () => {
    map.classList.toggle('inactive', document.hidden)
    if (document.hidden) stopFuture()
  })
  // Pointing at an app lights everything it hands work to or gets work from. Pointing at a
  // line, or its joint, picks out that pair and explains what passes between them. — Claude Opus 5.6
  const nodes = Array.from(map.querySelectorAll<HTMLElement>('.satellite'))
  const joints = Array.from(map.querySelectorAll<HTMLElement>('.joint'))
  const note = get('.now')
  const appOf = (node: HTMLElement) => (node.dataset.node ?? node.dataset.branch) as AppId
  const placed = new Set(nodes.map(appOf))
  let lit: HTMLElement | null = null
  function highlight(from: HTMLElement | null) {
    if (from === lit) return
    lit = from
    const joint = from && joints.includes(from) ? from : null
    const id = from && !joint ? appOf(from) : null
    // Count the neighbours you can see here. The app’s own panel lists the rest.
    const peers = (id ? handoffsFor(id).map((h) => otherEnd(h, id)) : []).filter((peer) => placed.has(peer))
    const shown = new Set<string>(joint ? [joint.dataset.from!, joint.dataset.to!] : id ? [id, ...peers] : [])
    for (const node of nodes) node.classList.toggle('dim', !!from && !shown.has(appOf(node)))
    for (const arc of map.querySelectorAll<SVGGElement>('.arc'))
      arc.classList.toggle('lit', !!id && shown.has(arc.dataset.key!))
    for (const link of joints) {
      const on = link === joint || (!!id && [link.dataset.from, link.dataset.to].includes(id))
      link.classList.toggle('on', on)
      get('[data-bond="' + link.dataset.joint + '"]', map).classList.toggle('lit', on)
    }
    note.hidden = !from
    if (joint) note.innerHTML = icon('route', 15) + joint.getAttribute('aria-label')
    else if (id)
      note.innerHTML =
        icon('route', 15) +
        apps[id].name +
        (peers.length === 1 ? ' connects to ' + apps[peers[0]].name : ' connects to ' + peers.length + ' apps')
  }
  const part = (target: EventTarget | null) =>
    target instanceof Element ? target.closest<HTMLElement>('.satellite,.joint') : null
  const focused = () => map.querySelector<HTMLElement>(':is(.satellite,.joint):focus-visible')
  map.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && !e.buttons) highlight(part(e.target) ?? lineAt(map, e) ?? focused())
  })
  map.addEventListener('pointerleave', (e) => {
    if (e.pointerType === 'mouse') highlight(focused())
  })
  map.addEventListener('focusin', () => highlight(focused()))
  map.addEventListener('focusout', () => highlight(null))
  // A tap has no hover, so it opens the explanation and leaves it open until the next tap.
  map.addEventListener('click', (e) => {
    if (!(e.target instanceof Element) || e.target.closest('.satellite')) return
    const line = e.target.closest('.power') ? null : (part(e.target) ?? lineAt(map, e, 16))
    highlight(line)
    if (!line) return
    e.preventDefault()
    reveal(line)
  })
  document.addEventListener('pointerdown', (e) => {
    if (e.target instanceof Node && !map.contains(e.target)) highlight(null)
  })
  apply()
}
function setupNavigation() {
  menu.onclick = (e) => {
    e.stopPropagation()
    hint.hidden = true
    const expand = menu.getAttribute('aria-expanded') !== 'true'
    menuOpen(expand)
    if (expand) nav.querySelector('a')?.focus({ preventScroll: true })
  }
  panel.addEventListener('cancel', (e) => {
    e.preventDefault()
    closePanel()
  })
  let backdrop = false
  panel.addEventListener('pointerdown', (e) => {
    backdrop = e.target === panel && outside(e)
  })
  panel.addEventListener('click', (e) => {
    if (backdrop && e.target === panel && outside(e)) closePanel()
    backdrop = false
  })
  function outside(e: MouseEvent) {
    const r = panel.getBoundingClientRect()
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
  }
  // A shared link can open a detail directly. Keep Close on the site. Found and fixed by GPT-6.3 Astra.
  function closePanel() {
    if (closing) return
    if (depth() > 0) {
      closing = true
      history.go(-depth())
    } else {
      history.replaceState(null, '', location.pathname + location.search)
      show('')
    }
  }
  function remember() {
    if (!panel.open) return
    savedViews.set(depth(), {
      hash: currentHash,
      scroll: panel.scrollTop,
      focus: Array.from(panel.querySelectorAll(controls)).indexOf(document.activeElement ?? panel),
      seconds: panel.querySelector('video')?.currentTime ?? 0,
      query: panel.querySelector<HTMLInputElement>('#query')?.value ?? '',
      expanded: !!panel.querySelector('details[open]'),
    })
  }
  function visit(hash: string, replace = false, autoplay = false) {
    if (!panel.open) {
      initialFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
      savedViews.clear()
    } else if (!replace) remember()
    const level = depth()
    const direct = level === 0 ? panel.open : history.state.direct
    const next = replace ? level : level + 1
    savedViews.delete(next)
    const state = { depth: next, token: session, direct }
    if (replace) history.replaceState(state, '', hash)
    else history.pushState(state, '', hash)
    // Moving along an open workflow changes the step and leaves everything else alone.
    const [view, id, step] = hash.slice(1).split('/')
    const story = view === 'workflow' && paths.find((s) => s.id === id)
    if (replace && story && currentHash.startsWith('#workflow/') && currentHash.split('/')[1] === id) {
      currentHash = hash
      hint.hidden = true
      turnStep(story, stepIndex(story, step))
    } else show(hash, undefined, autoplay)
    decorate(panel)
  }
  function restore() {
    if (closing) {
      closing = false
      if (modalPath(location.hash)) {
        history.replaceState(null, '', location.pathname + location.search)
      }
    }
    const to = location.hash
    if (!modalPath(to) && !panel.open) return
    const saved = savedViews.get(depth())
    show(to, saved?.hash === to ? saved : undefined)
    decorate(panel)
  }
  window.addEventListener('popstate', restore)
  // Opening the detail or resizing the window changes how much room the longest step needs.
  panel.addEventListener('toggle', reserveStep, true)
  window.addEventListener('resize', reserveStep)
  void document.fonts.ready.then(reserveStep)
  document.addEventListener('click', (e) => {
    if (!(e.target instanceof Element)) return
    const target = e.target.closest<HTMLElement>(controls)
    if (!e.target.closest('#menu') && nav.classList.contains('expanded')) menuOpen(false)
    // A tap on a connection has just opened its explanation.
    if (!e.defaultPrevented) hint.hidden = true
    if (!target) return
    if (target.id === 'back') {
      if (depth() > 0) history.back()
      else closePanel()
      return
    }
    if (target.hasAttribute('data-close')) {
      closePanel()
      return
    }
    if (target.id === 'copy') {
      if (!navigator.clipboard) {
        get('span', target).textContent = 'Use address bar'
        return
      }
      const chapter = panel.querySelector<HTMLAnchorElement>('#read-step')
      const share = chapter ? chapter.href.replace('#workflow/', '#video/') : location.href
      navigator.clipboard
        .writeText(share)
        .then(() => {
          if (target.isConnected) get('span', target).textContent = 'Copied'
        })
        .catch(() => (get('span', target).textContent = 'Copy failed'))
      return
    }
    if (
      !(target instanceof HTMLAnchorElement) ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      e.shiftKey ||
      e.button !== 0
    )
      return
    const hash = target.getAttribute('href') ?? ''
    if (modalPath(hash)) {
      e.preventDefault()
      target.focus({ preventScroll: true })
      visit(hash, target.hasAttribute('data-step'), hash.startsWith('#video/'))
    }
  })
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      hint.hidden = true
      if (nav.classList.contains('expanded')) {
        menuOpen(false)
        menu.focus()
      }
    }
    if (e.defaultPrevented || e.metaKey || e.altKey || e.ctrlKey || e.target instanceof HTMLInputElement) return
    if (e.key === '/' && !panel.open) {
      e.preventDefault()
      visit('#search')
    }
    if (panel.open && panel.className === 'workflow' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
      const active = panel.querySelector('.steps [aria-current]')
      const next = e.key === 'ArrowLeft' ? active?.previousElementSibling : active?.nextElementSibling
      if (next instanceof HTMLAnchorElement) {
        e.preventDefault()
        visit(next.hash, true)
      }
    }
  })
  const tabs = Array.from(nav.querySelectorAll('a'))
  const sections = tabs.map((a) => get(a.hash))
  let active = ''
  function mark() {
    const bottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 3
    const selected = bottom
      ? 'videos'
      : (sections.filter((s) => s.getBoundingClientRect().top <= window.innerHeight * 0.35).at(-1)?.id ??
        'overview')
    if (active === selected) return
    active = selected
    tabs.forEach((a) => {
      if (a.hash === '#' + selected) a.setAttribute('aria-current', 'location')
      else a.removeAttribute('aria-current')
    })
  }
  window.addEventListener('scroll', mark, { passive: true })
  window.addEventListener('resize', mark)
  mark()
  if (modalPath(location.hash)) restore()
}
function decorate(scope: ParentNode) {
  for (const el of scope.querySelectorAll<HTMLElement>(
    'a:not([data-tip]),button:not([data-tip]),summary:not([data-tip]),input:not([data-tip])',
  )) {
    const hash = el.getAttribute('href') ?? ''
    const key = hash.split('/')[1]
    if (hash.startsWith('#app/') && isAppId(key))
      el.dataset.tip = el.classList.contains('directory-card')
        ? 'See an example and related workflows'
        : apps[key].summary
    else if (hash.startsWith('#workflow/'))
      el.dataset.tip = paths.find((s) => s.id === key)?.summary ?? 'Read each step'
    else if (hash === site.setup) el.dataset.tip = 'Explore the desk and hardware'
    else if (hash === site.source) el.dataset.tip = 'Browse the source of this site'
    else if (hash === 'notices.txt') el.dataset.tip = 'Read the site, icon and font licences'
    else if (el.tagName === 'SUMMARY')
      el.dataset.tip = el.closest('.transcript')
        ? 'Read the narration and jump to a chapter'
        : 'Read how this step works'
    else if (el.hasAttribute('data-seek')) el.dataset.tip = 'Jump to this point in the video'
    else if (el.id === 'reset') el.dataset.tip = 'Clear the search and category'
    else if (el.id === 'query') el.dataset.tip = 'Search by name or task'
    else if (el.id === 'menu') el.dataset.tip = 'Choose a section of the site'
  }
}
// The control that the hint is describing.
let hinted: HTMLElement | null = null
function reveal(el: HTMLElement | null) {
  hinted = el
  if (!el?.dataset.tip) {
    hint.hidden = true
    return
  }
  const parent = panel.open ? panel : get('main')
  if (hint.parentElement !== parent) parent.append(hint)
  // A connection has a title on the first line and its explanation on the second.
  const [title, text] = el.dataset.tip.split('\n')
  if (text) {
    const heading = document.createElement('b')
    heading.textContent = title
    hint.replaceChildren(heading, '\n' + text)
  } else hint.textContent = title
  hint.hidden = false
  const r = el.getBoundingClientRect(),
    w = hint.offsetWidth,
    h = hint.offsetHeight
  hint.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + (r.width - w) / 2)) + 'px'
  hint.style.top = (r.top > h + 18 ? r.top - h - 10 : Math.min(innerHeight - h - 8, r.bottom + 10)) + 'px'
}
function tooltips() {
  const map = get('.system')
  // A panel may open under a still pointer. Delay hover hints until the pointer moves. — GPT-6.3 Astra
  const trigger = (e: PointerEvent, target: EventTarget | null) =>
    lineAt(map, e, 9, target) ?? (target instanceof Element ? target.closest<HTMLElement>('[data-tip]') : null)
  const hide = () => reveal(null)
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) return
    const next = trigger(e, e.target)
    if (hinted !== next || (next && hint.hidden)) reveal(next)
  })
  document.addEventListener('pointerout', (e) => {
    if (e.pointerType === 'mouse' && trigger(e, e.relatedTarget) !== hinted) hide()
  })
  document.addEventListener('focusin', (e) => {
    if (e.target instanceof Element && e.target.matches(':focus-visible'))
      reveal(e.target.closest<HTMLElement>('[data-tip]'))
  })
  document.addEventListener(
    'scroll',
    () => {
      if (!hinted || hint.hidden) return
      if (hinted.matches(':hover,:focus-visible')) reveal(hinted)
      else hide()
    },
    true,
  )
  for (const event of ['focusout', 'pointerdown']) document.addEventListener(event, hide, true)
  window.addEventListener('resize', hide)
}
// A missed image request must leave a usable icon and link, including on a
// page restored from cache or a newly inserted search result. — GPT-6.3 Astra
function discardFailedImage(element: EventTarget | null) {
  if (element instanceof HTMLImageElement && element.matches('.app-icon,.app-card')) element.remove()
}
document.addEventListener('error', (e) => discardFailedImage(e.target), true)
for (const img of document.querySelectorAll<HTMLImageElement>('.app-icon')) {
  if (img.complete && !img.naturalWidth) discardFailedImage(img)
}
setupRuns()
setupDirectory()
setupMap()
setupNavigation()
decorate(document)
tooltips()
