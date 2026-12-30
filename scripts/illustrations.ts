// App placement, wire paths and workflow illustrations for the static page. — GPT-6.3 Astra
import { apps, foreground } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
import type { Story } from '../src/stories.ts'
import model from '../studio/sculpture.json' with { type: 'json' }
import { handoffs } from '../src/connections.ts'
import { attachments, bonds, route } from '../src/wiring.ts'
import { appTrail, duration, escape, icon, tile, stepTip } from '../src/library.ts'

export const exclamation = 'FUTURE!'
// The parts of Codex that Ethan uses most. They sit on its plate on the map.
const modes = ['Computer Use', 'Voice Mode', 'Ultrafast']
// The map uses the short name of an editor extension. Its link keeps the full one.
const label = (id: AppId) => apps[id].name.replace(' VS Code', '')

export function map(revision: string, poses: string, renderer: string, paint: string) {
  const home = attachments(model).map((socket) => ({
    id: socket.id,
    ...route(socket, socket.rest, socket.tip),
    compact: route(socket, socket.rest, socket.tip, 800),
  }))
  const { branches, lines: pairs } = bonds(Object.fromEntries(home.map(({ id, x, y }) => [id, { x, y }])))
  const at = ({ x, y }: { x: number; y: number }) => `--x:${x / 8}%;--y:${(y / 632) * 100}%`
  const lines = home
    .map(
      ({ id, path, compact }, i) =>
        `<svg class="wires" data-compact="${compact.path}" viewBox="0 0 800 632" preserveAspectRatio="none" fill="none" aria-hidden="true">
	 <g class="arc" data-key="${id}" style="--pulse:${apps[id].color};--delay:-${i * 1.017}s"><use class="keyline" href="#wire-${id}"/><path id="wire-${id}" d="${path}"/><path class="point" d="${path}" pathLength="100"/><rect class="socket" x="-6" y="-6" width="12" height="12"/></g></svg>`,
    )
    .join('')
  // Lines between two apps. The script moves them for a phone and while the sculpture turns.
  const links = pairs
    .map(
      ({ key, from, path }) =>
        `<g class="bond" data-bond="${key}" style="--pulse:${apps[from].color}"><path d="${path}"/><path class="point" d="${path}" pathLength="100"/></g>`,
    )
    .join('')
  const joints = pairs
    .map(({ key, from, to, joint }) => {
      const handoff = handoffs.find((h) => h.from === from && h.to === to)
      if (!handoff) throw Error('Explain ' + key + ' in connections.ts')
      const title = apps[from].name + ' to ' + apps[to].name
      return `<button type="button" class="joint" data-joint="${key}" data-from="${from}" data-to="${to}" style="${at(joint)};--pulse:${apps[from].color}" aria-label="${title}" aria-description="${escape(handoff.text)}" data-tip="${title}\n${escape(handoff.text)}"></button>`
    })
    .join('')
  const card = (id: AppId, kind: string, data: string, spot: { x: number; y: number }) =>
    `<a class="satellite${kind}" ${data} href="#app/${id}"${id === 'codex' ? '' : ` aria-label="${escape(apps[id].name)}"`} data-tip="${escape(apps[id].name)}&#10;${escape(apps[id].summary)}" style="${at(spot)}">${tile(id)}`
  const cards = home
    .map(({ id, x, y, compact }) => {
      const hub = id === 'codex'
      const kind = hub ? ' hub' : label(id).length > 14 ? ' long' : ''
      const name = `<span class="node-name">${label(id)}</span>`
      return `${card(id, kind, `data-node="${id}" data-wide="${x} ${y}" data-compact="${compact.x} ${compact.y}"`, { x, y })}${hub ? `<span>${name}${modes.map((mode) => ` <span class="mode">${mode}</span>`).join('')}</span>` : name}</a>`
    })
    .join('')
  const extras = (Object.keys(branches) as (keyof typeof branches)[])
    .map(
      (id) =>
        `${card(id, ' branch', `data-branch="${id}"`, branches[id])}<span class="node-name">${label(id)}</span></a>`,
    )
    .join('')
  return `<div class="map-wrap"><div class="system" role="group" aria-label="How the apps connect">
	 <svg class="wires bonds" viewBox="0 0 800 632" preserveAspectRatio="none" fill="none" aria-hidden="true">${links}</svg>
	 ${lines}
	 <button type="button" class="power" data-renderer="./orbit.js?v=${renderer}" data-paint="media/paint.webp?v=${paint}" data-poses="media/crunch.webp?v=${poses}" aria-label="${exclamation} sculpture" aria-description="Drag or use the arrow keys to rotate. Press Home to reset. Press Enter for ${exclamation}" aria-pressed="false" data-tip="Drag to turn it. Double-click to reset. Tap or hold for ${exclamation}">
	 <img width="1240" height="1240" src="media/assembly.webp?v=${revision}" fetchpriority="high" alt="" draggable="false">
	 <canvas class="frames" aria-hidden="true"></canvas><canvas class="orbit" aria-hidden="true"></canvas><span aria-hidden="true" class="future" hidden>${exclamation}</span>
	 </button>${cards}${extras}${joints}
	 </div><div class="map-caption"><p class="note"><span class="usual">Pick a square for an example.<br>Drag to rotate. Hold for ${exclamation}</span><span class="now" hidden></span></p>
	 <a class="all-connections" href="#connections" data-tip="Search app connections and other integrations">${icon('route', 16)} All connections</a><div class="switches"><button type="button" id="reset-view" disabled aria-label="Reset view" data-tip="Reset the view (Home)">${icon('rotate-ccw', 15)}Reset</button><button type="button" id="motion" aria-label="Pause animation" data-tip="Stop movement on the app map">${icon('pause', 14)}Pause</button></div></div></div>`
}

// Oversized signs for the featured workflows. — GPT-6.3 Astra
export function illustration(id: string) {
  const drawings: Record<string, string> = {
    // A selection, pointer and speech travel together in Agent Flow.
    overview: `<path d="M29 18h58v14H43v35H29zM211 18h-58v14h44v35h14zM29 152h58v-14H43v-35H29zM64 57h113v15H64zM64 87h56v14H64zM136 80l85 40-35 7 13 30-18 8-14-32-24 25zM241 76h15v30h-15zM271 49h15v84h-15zM301 23h15v136h-15zM331 57h15v68h-15zM361 40h15v102h-15zM391 72h15v38h-15z"/>`,
    voice: `<rect x="185" y="14" width="70" height="95" rx="34"/><path d="M159 73v4a61 61 0 0 0 122 0v-4M220 138v26m-48 0h96" stroke="currentColor" stroke-width="13" fill="none"/><path d="M78 64h13v27H78zM104 37h13v81h-13zM126 54h13v47h-13zM297 54h13v47h-13zM323 37h13v81h-13zM349 64h13v27h-13z"/>`,
    music: `<path d="M40 82h16v58H40zM68 34h16v106H68zM96 58h16v82H96zM124 92h16v48h-16zM152 111h16v29h-16zM180 123h16v17h-16zM208 123h16v17h-16zM236 110h16v30h-16zM264 124h16v16h-16zM292 111h16v29h-16zM320 70h16v70h-16zM348 36h16v104h-16zM376 66h16v74h-16z"/><path fill-rule="evenodd" d="M154 10h148v69h-57l-34 27V79h-57zM168 24v41h120V24z"/><path d="M186 37h14v15h-14zM221 37h14v15h-14zM256 37h14v15h-14z"/>`,
    recording: `<circle cx="58" cy="88" r="22"/><path d="M104 76v24m24-50v76m24-101v126m24-96v66m24-50v34m24-53v72m24-105v138m24-96v54m24-38v22" stroke="currentColor" stroke-width="14"/><path fill-rule="evenodd" d="M324 34h90v87h-39l-32 26v-26h-19zM338 48v59h62V48z"/><path d="M349 62h40v11h-40zM349 82h27v11h-27z"/>`,
    sofa: `<path fill-rule="evenodd" d="M160 14h238v125H215v-14h169V28H174v40h-14zM255 134h40v15h42v12H212v-12h43z"/><path d="M32 133l104-60 19 32-104 60zM185 93l112-60 4 8-112 60z" /><path d="M253 40l48 10-13 44-11-24-19 11-8-14 19-11zM143 38h10v23h-10zM109 54l8-7 14 16-8 7zM158 69l15-18 9 8-16 18z"/>`,
  }
  if (!drawings[id]) throw Error('Draw a sign for ' + id)
  return `<svg class="drawing" viewBox="0 0 440 176" aria-hidden="true" fill="currentColor">${drawings[id]}</svg>`
}

// A slab in the same projection as the sculpture. Its front edge falls to the
// right and its depth climbs away, so headings and model share one space.
export const beam = (heading: string, extra = '') => `<div class="beam">${heading}${extra}</div>`

// One workflow is a block with a wire leaving it, and the apps it needs sit on
// that wire in order. Every row uses the same five positions, so an app can be
// traced from task to task.
export function run(story: Story, paint?: string) {
  const { id, title, summary, steps, film } = story
  const units = id === 'overview' ? 'chapters' : 'steps'
  const time = film ? ' · ' + duration(id) + ' video' : ''
  const chain = steps
    .map(({ app, title, example }) => {
      const { name, color } = apps[app]
      return `<li><button type="button" data-app="${app}" aria-pressed="false" aria-label="${escape(name + ' ' + title)}" data-example="${escape(example)}" data-tip="${escape(stepTip(app, example))}" style="--tint:${color};--face:${foreground(color)}">${tile(app)}<b>${name}</b> <small>${title}</small></button></li>`
    })
    .join('')
  return `<article class="run${paint ? ' lead' : ''}" data-apps="${appTrail(story).join(' ')}"${paint ? ` style="--tint:${paint};--face:${foreground(paint)}"` : ''}>
 <a class="run-head" href="#workflow/${id}" data-tip="Open the ${steps.length} ${units}${film ? ' or watch the ' + duration(id) + ' video' : ''}"><span class="run-meta">${steps.length} ${units}${time}${icon('arrow-up-right', 20)}</span>${paint ? illustration(id) : ''}<h3>${title}</h3><p>${summary}</p></a>
 <ol class="chain" aria-label="Apps in order">${chain}</ol></article>`
}
