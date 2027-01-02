// Build-time HTML and the browser use the same app records, workflows and measured audio timelines. — GPT-6.3 Astra
import { apps, colours, directoryOrder, foreground } from './apps.ts'
import type { AppId } from './apps.ts'
import { handoffs, handoffsFor, integrations, integrationsFor, otherEnd } from './connections.ts'
import { stories } from './stories.ts'
import type { Story } from './stories.ts'
import { examples } from './examples.ts'
import { reviewProfiles, wandReview } from './review.ts'
import { author } from './identity.ts'
import registry from './links.json' with { type: 'json' }
import artwork from './artwork.json' with { type: 'json' }
import overview from '../studio/overview.json' with { type: 'json' }
import voice from '../studio/voice.json' with { type: 'json' }
import machines from '../studio/machines.json' with { type: 'json' }
import review from '../studio/review.json' with { type: 'json' }

export const site = {
  author,
  repositorySummary: `See how ${author} uses Agent Flow and Agentic Mouse to show an AI what to do. Explore voice control with Hey Mac and the Magic Wand prototype.`,
  name: 'Agentic System',
  tagline: `Copy ${author}’s Agentic Setup for the future.`,
  url: 'https://ethansk.github.io/agentic-system/',
  source: 'https://github.com/EthanSK/agentic-system',
  setup: 'https://ethansk.github.io/ethan-setup/',
  setupName: 'Ethan’s Setup',
  description: `Explore ${author}’s Agentic Setup. Point, speak and show your AI what you mean.`,
}
export const paths: Story[] = [...stories, wandReview, ...examples]
// Keep each featured workflow’s colour with its ID when changing the order of the stack. — GPT-6.3 Astra
export const featureColours: Record<string, string> = {
  overview: colours.aqua,
  voice: colours.violet,
  sofa: colours.lemon,
  recording: colours.peach,
  music: colours.lilac,
}
export const features = Object.keys(featureColours).map((id) => paths.find((path) => path.id === id)!)
export const timelines: Record<string, typeof overview> = { overview, voice, machines, review }
export const destinations: Record<string, string> = registry.urls
export const mediaFile = (id: string, ext: 'webp' | 'mp4' | 'vtt') =>
  'media/' + id + '.' + ext + '?v=' + timelines[id].fingerprint.slice(0, 12)
export const duration = (id: string) => clock(Math.round(timelines[id].duration))
export function clock(seconds: number) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')
}
export function related(id: AppId) {
  return paths.filter((s) => s.steps.some((t) => t.app === id))
}
export function appTrail(story: Story) {
  return [...new Set(story.steps.map((s) => s.app))]
}
export function workflowPeers(id: AppId) {
  return [...new Set(related(id).flatMap(appTrail))].filter((a) => a !== id)
}
// One step can use the same app as another. Keep the specific example under the pointer.
export function stepTip(id: AppId, example: string, selected = false) {
  return (
    apps[id].name +
    '\n' +
    example +
    ' · ' +
    (selected ? 'Select again to clear the highlight.' : 'Select to highlight matching workflows.')
  )
}

const words = (query: string) =>
  query
    .trim()
    .toLowerCase()
    .replace(/\bbetter\s*git\b/g, 'bettergit')
    .split(/\s+/)
function matches(terms: string[], parts: string[]) {
  const text = parts
    .join(' ')
    .toLowerCase()
    .replace(/\bbetter\s+git\b/g, 'better git bettergit')
  return terms.every((term) => text.includes(term))
}
// This skill is a side note. It can read a job’s result without being wired into the app map.
const health = {
  name: 'Daily Health Check',
  summary: 'Did last night’s backup finish? Ask your agent to flag missed jobs, old backups and low disk space in one report.',
  url: 'https://github.com/EthanSK/daily-health-check',
}
export function matchesHealthCheck(query: string) {
  return matches(words(query.replace(/[-_]+/g, ' ')), [
    health.name, nameKey(health.name), health.summary, 'skill checks scheduled tasks free storage read only',
  ])
}
export function healthNote() {
  return `<a class="health-note" href="${health.url}" target="_blank" rel="noopener noreferrer" data-tip="Open the skill and setup instructions on GitHub in a new tab">
    <strong>${health.name} ${icon('arrow-up-right', 17)}</strong><span>${health.summary}</span></a>`
}
// Ethan’s purple and blue pointer is a macOS recommendation, separate from the site’s paint colours.
export const pointerColours = { fill: '#9437FF', outline: '#73FDFF' }
const pointerTitle = 'Make your pointer stand out'
const pointerSettings = 'System Settings → Accessibility → Display → Pointer'
export function pointerLink(query?: string) {
  if (query !== undefined && (!query.trim() || !matches(words(query), [
    pointerTitle, pointerSettings, 'macOS cursor mouse purple and blue cyan fill outline colours colors hex',
    ...Object.values(pointerColours),
  ]))) return ''
  return `<a class="text-button pointer-link" href="#pointer" data-tip="See the purple fill and blue outline, and copy each colour code">${icon('mouse-pointer-2', 17)} Pointer colours on Mac ${icon('arrow-right', 17)}</a>`
}
export function pointerGuide() {
  const { fill, outline } = pointerColours
  const arrow = `<svg aria-hidden="true" viewBox="0 0 72 96" fill="${fill}" stroke="${outline}" stroke-width="5" stroke-linejoin="round"><path d="M10 6V77L28 60L43 90L57 83L42 54H67Z"/></svg>`
  return `<section id="pointer" tabindex="-1" aria-labelledby="pointer-title">
    <div class="pointer-sample" aria-hidden="true">${arrow}${arrow}</div>
    <div class="pointer-instructions">
      <span class="eyebrow">Mac tip</span>
      <h3 id="pointer-title">${pointerTitle}</h3>
      <p>Try a purple fill with a bright blue outline. It helps you follow the pointer across light and dark windows.</p>
      <p class="settings-path">${pointerSettings}</p>
      <p>Click a colour in Pointer settings. Choose RGB Sliders in the colour picker and paste the code into the hex field.</p>
      <a href="https://support.apple.com/guide/mac-help/make-the-pointer-easier-to-see-mchlp2920/mac" target="_blank" rel="noopener noreferrer" class="text-button" data-tip="Open Apple’s guide to changing and resetting pointer colours">Apple’s pointer guide ${icon('arrow-up-right', 16)}</a>
    </div>
    <div class="pointer-colours">
      ${Object.entries(pointerColours).map(([part, value]) =>
        `<div class="pointer-colour">
          <span class="swatch" style="background:${value}"></span>
          <span>${part === 'fill' ? 'Fill' : 'Outline'}<code>${value.slice(1)}</code></span>
          <button type="button" class="text-button" data-tip="Copy the ${part} code without the # for the Mac colour picker">${icon('copy', 16)} <span>Copy</span><span class="sr"> pointer ${part} colour</span></button>
        </div>`).join('')}
      <p class="sr" role="status"></p>
    </div>
  </section>`
}
export function reviewPicker(current: typeof reviewProfiles[number] = reviewProfiles[0], inGuide = false) {
  return `<div class="review-picker">
    <div role="group" aria-label="Code review profile">${reviewProfiles.map((profile) =>
      `<button type="button" data-profile="${profile.id}" data-tip="${profile.tip}" aria-pressed="${profile === current}">${profile.name}</button>`,
    ).join('')}</div>
    ${inGuide ? '' : `<p data-check="0" aria-live="polite">${wandReview.steps[0].check[current.id]}</p>`}
  </div>`
}
export function reviewPanel() {
  return `<section id="review-profiles" aria-labelledby="profile-title">
    <div class="review-intro">
      <span class="eyebrow">VS Code / Review profiles</span>
      <h3 id="profile-title">Check your agent’s code</h3>
      <a class="text-button" href="#workflow/${wandReview.id}/1" data-tip="Set up ${apps.git.name} and the ${apps.wand.name} prototype">${wandReview.title} ${icon('arrow-right', 19)}</a>
    </div>
    ${reviewPicker()}
  </section>`
}
export function findConnections(query: string) {
  // An exact app name in a shared link means just that app, not a passing mention in another example.
  const match = directoryOrder.find((id) => appNameRank(id, query) === 0)
  if (match) return { match, pairs: handoffsFor(match), services: integrationsFor(match) }
  const terms = words(query)
  const names = (id: AppId) => [apps[id].name, nameKey(apps[id].name)]
  return {
    match,
    pairs: handoffs.filter(({ from, to, text, optional }) =>
      matches(terms, [...names(from), ...names(to), text, optional ?? '']),
    ),
    services: integrations.filter(({ app, name, text }) => matches(terms, [...names(app), name, text])),
  }
}
// “BetterGit” and “Better Git” should both find Better Git VS Code.
const nameKey = (name: string) => name.toLowerCase().replace(/\s+/g, '')
export function appNameRank(id: AppId, query: string) {
  const name = nameKey(apps[id].name)
  const key = nameKey(query)
  if (!key) return 2
  return name === key ? 0 : name.includes(key) ? 1 : 2
}
export function results(query: string, group: string) {
  const terms = words(query)
  const match = (...parts: string[]) => matches(terms, parts)
  // Looking up an app by name should find the app itself. Use the connection list for its neighbours.
  const named = query.trim() && directoryOrder.some((id) => appNameRank(id, query) < 2)
  const found = directoryOrder.filter((id) => {
    const a = apps[id]
    return (
      (group === 'All' || group === a.group) &&
      match(
        a.name,
        nameKey(a.name),
        a.summary,
        a.kind,
        a.group,
        a.use,
        a.example,
        ...(named
          ? []
          : handoffsFor(id).flatMap((h) => [apps[otherEnd(h, id)].name, h.text, h.optional ?? ''])),
        ...integrationsFor(id).flatMap(({ name, text }) => [name, text]),
      )
    )
  })
  // Keep the usage order for ties, but show a named app ahead of matches in descriptions.
  if (query.trim()) found.sort((a, b) => appNameRank(a, query) - appNameRank(b, query))
  const journeys = paths.filter((s) =>
    match(
      s.title,
      s.summary,
      ...(s === wandReview
        ? ['code review profiles', ...reviewProfiles.map((p) => p.name),
            ...wandReview.steps.flatMap((step) => Object.values(step.check))]
        : []),
      ...s.steps.flatMap((t) => [
        t.title,
        apps[t.app].name,
        nameKey(apps[t.app].name),
        t.example,
        t.text,
        t.detail,
      ]),
    ),
  )
  return { found, journeys }
}
export function escape(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
}
export function icon(name: string, size = 19) {
  return `<svg class="icon i-${name}" aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><use href="#g-${name}"/></svg>`
}
// “App icons” stay square on the map and in lists. “Social cards” are the
// wide project previews, loaded only when an app opens. — GPT-6.3 Astra
type Artwork = { file: string; width: number; height: number; sha256: string }
const art: Partial<Record<AppId, { icon?: Artwork; card?: Artwork }>> = artwork
export function projectImage(id: AppId, role: 'icon' | 'card') {
  const asset = art[id]?.[role]
  if (!asset) return ''
  const { width, height, file, sha256 } = asset
  return `<img class="app-${role}" src="${file}?v=${sha256.slice(0, 10)}" width="${width}" height="${height}" alt="" draggable="false">`
}
export function tile(id: AppId) {
  const app = apps[id]
  return `<span class="tile" style="--tint:${app.color};--face:${foreground(app.color)}">${projectImage(id, 'icon')}${icon(app.icon, 30)}</span>`
}
export function appLink(id: AppId) {
  return `<a href="#app/${id}" class="chip">${tile(id)}${apps[id].name}</a>`
}
export function pathway(s: Story, startAt?: AppId) {
  const step = startAt ? s.steps.findIndex((t) => t.app === startAt) + 1 : 0
  const path = step ? '/' + step : ''
  const label = step ? 'Step ' + step + ' of ' + s.steps.length : s.steps.length + ' steps'
  // Show every app on the way, with the one the visitor came from picked out.
  const strip = s.steps.map((t, i) => `<i${i === step - 1 ? ' class="here"' : ''}>${tile(t.app)}</i>`).join('')
  return `<a class="row" href="#workflow/${s.id}${path}"><span>${s.title}<small>${label}${s.film ? ' · ' + duration(s.id) + ' video' : ''}</small></span><span class="strip" aria-hidden="true">${strip}</span>${icon('chevron-right')}</a>`
}
export function directoryCard(id: AppId, hidden = false) {
  const a = apps[id]
  const uses = related(id).length
  return `<a class="directory-card"${hidden ? ' hidden' : ''} style="--tint:${a.color};--face:${foreground(a.color)}" data-id="${id}" href="#app/${id}"><span class="plate">${tile(id)}</span><span class="label"><strong>${a.name}</strong><small>${a.summary}</small><span class="workflow-count">${uses} workflow${uses === 1 ? '' : 's'}</span></span>${icon('arrow-up-right', 20)}</a>`
}
