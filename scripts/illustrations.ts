// App placement, wire paths and workflow illustrations for the static page. — GPT-6.3 Astra
import { apps, colours, foreground } from '../src/apps.ts'
import type { Story } from '../src/stories.ts'
import model from '../studio/sculpture.json' with { type: 'json' }
import { attachments, route } from '../src/wiring.ts'
import { appTrail, duration, escape, icon, tile } from '../src/library.ts'

// The mark is a square-cut S with a single clay contact. — GPT-6.3 Astra
export const emblem = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42"><path d="M0 0H42V10H11V16H42V42H0V32H31V26H0Z" fill="#080808"/><path d="M0 32H11V42H0Z" fill="${colours.clay}"/></svg>`

export const exclamation = 'FUTURE!'
export function map(revision: string, poses: string, renderer: string, paint: string) {
  const home = attachments(model).map((socket) => ({
    id: socket.id,
    ...route(socket, socket.rest, socket.tip),
    compact: route(socket, socket.rest, socket.tip, 800),
  }))
  const lines = home
    .map(
      ({ id, path, compact }, i) =>
        `<svg class="wires" data-compact="${compact.path}" viewBox="0 0 800 632" preserveAspectRatio="none" fill="none" aria-hidden="true">
    <g class="arc" data-key="${id}" style="--pulse:${apps[id].color};--delay:-${i * 1.017}s"><use class="keyline" href="#wire-${id}"/><path id="wire-${id}" d="${path}"/><path class="point" d="${path}" pathLength="100"/><rect class="socket" x="-6" y="-6" width="12" height="12"/></g></svg>`,
    )
    .join('')
  const cards = home
    .map(
      ({ id, left, top, compact }) =>
        `<a class="satellite" data-node="${id}" href="#app/${id}" aria-label="${apps[id].name}" data-tip="${apps[id].summary}" style="--x:${left};--y:${top};--compact:${compact.top}">${tile(id)}<span class="node-name">${apps[id].name}</span></a>`,
    )
    .join('')
  return `<div class="map-wrap"><div class="system" role="group" aria-label="Explore eight featured apps">
 ${lines}
 <button type="button" class="power" data-renderer="./orbit.js?v=${renderer}" data-paint="media/paint.webp?v=${paint}" data-poses="media/crunch.webp?v=${poses}" aria-label="${exclamation} sculpture" aria-description="Drag or use the arrow keys to rotate. Press Home to reset. Press Enter for FUTURE!" aria-pressed="false" data-tip="Drag to rotate. Tap for FUTURE!">
  <img width="1240" height="1240" src="media/assembly.webp?v=${revision}" fetchpriority="high" alt="" draggable="false">
  <canvas class="frames" aria-hidden="true"></canvas><canvas class="orbit" aria-hidden="true"></canvas><span aria-hidden="true" class="future" hidden>${exclamation}</span>
 </button>${cards}
 </div><div class="map-caption"><button type="button" id="reset-view" disabled aria-label="Reset view" data-tip="Reset the view (Home)">${icon('rotate-ccw', 15)}</button><span>${icon('mouse-pointer-2', 15)} Select an app or drag the sculpture</span><button type="button" id="motion" aria-label="Pause animation" data-tip="Stop movement on the app map">${icon('pause', 14)}</button></div></div>`
}

// Oversized command, transfer and branch signs belong to their respective workflows. — GPT-6.3 Astra
export function illustration(id: string) {
  let art: string
  if (id === 'voice') {
    art = `<rect x="185" y="14" width="70" height="95" rx="34"/><path d="M159 73v4a61 61 0 0 0 122 0v-4M220 138v26m-48 0h96" stroke="currentColor" stroke-width="13" fill="none"/><path d="M78 64h13v27H78zM104 37h13v81h-13zM126 54h13v47h-13zM297 54h13v47h-13zM323 37h13v81h-13zM349 64h13v27h-13z"/>`
  } else if (id === 'machines') {
    art = `<path fill-rule="evenodd" d="M48 36h138v101H48zM62 50v73h110V50zM254 36h138v101H254zM268 50v73h110V50z"/><path d="M36 137h162v12H36zM242 137h162v12H242zM134 78h91V60l33 26-33 26V94h-91z"/><path d="m78 70 17 16-17 16M331 70l17 16-17 16" stroke="currentColor" stroke-width="10" fill="none"/>`
  } else {
    art = `<path d="M127 53v69M138 106h51l49-49h42M191 106l34 34h66" stroke="currentColor" stroke-width="13" fill="none"/><path d="M104 12h46v46h-46zM104 105h46v46h-46zM263 34h46v46h-46zM275 117h46v46h-46z"/>`
  }
  return `<svg class="drawing" viewBox="0 0 440 176" aria-hidden="true" fill="currentColor">${art}</svg>`
}

// A slab in the same projection as the sculpture. Its front edge falls to the
// right and its depth climbs away, so headings and model share one space.
export const beam = (heading: string, extra = '') => `<div class="beam">${heading}${extra}</div>`

// One workflow is a block with a wire leaving it, and the apps it needs sit on
// that wire in order. Every row uses the same five positions, so an app can be
// traced from task to task.
export function run(story: Story, paint?: string) {
  const { id, title, summary, steps, film } = story
  const time = film ? ' · ' + duration(id) + ' video' : ''
  const chain = steps
    .map(({ app, title }) => {
      const { name, color } = apps[app]
      return `<li><button type="button" data-app="${app}" aria-pressed="false" aria-label="${escape(name + ' ' + title)}" data-tip="Trace ${name} through the workflows" style="--tint:${color};--face:${foreground(color)}">${tile(app)}<b>${name}</b> <small>${title}</small></button></li>`
    })
    .join('')
  return `<article class="run${paint ? ' lead' : ''}" data-apps="${appTrail(story).join(' ')}"${paint ? ` style="--tint:${paint};--face:${foreground(paint)}"` : ''}>
 <a class="run-head" href="#workflow/${id}" data-tip="Follow ${steps.length} steps${film ? ' or watch the ' + duration(id) + ' video' : ''}"><span class="run-meta">${steps.length} steps${time}${icon('arrow-up-right', 20)}</span>${paint ? illustration(id) : ''}<h3>${title}</h3><p>${summary}</p></a>
 <ol class="chain" aria-label="Apps in order">${chain}</ol></article>`
}
