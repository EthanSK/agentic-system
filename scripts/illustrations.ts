// App placement, wire paths and workflow illustrations for the static page. — GPT-6.3 Astra
import { apps, colours } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
import { icon, tile } from '../src/library.ts'

// The mark is a square-cut S with a single clay contact. — GPT-6.3 Astra
export const emblem = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 42 42"><path d="M0 0H42V10H11V16H42V42H0V32H31V26H0Z" fill="#080808"/><path d="M0 32H11V42H0Z" fill="${colours.clay}"/></svg>`

// Card positions and hard-wired routes share a single coordinate system. — GPT-6.3 Astra
export const nodes: [AppId, number, number, string][] = [
  ['flow', 257, 60, 'M257 121V150H368V207'],
  ['codex', 543, 60, 'M543 121V150H436V207'],
  ['bridge', 704, 209, 'M674 192H604V257H474'],
  ['fleet', 704, 431, 'M674 414H602V364H488'],
  ['dj', 543, 570, 'M543 526V448H453V382'],
  ['wand', 257, 570, 'M257 526V448H349V380'],
  ['mouse', 96, 431, 'M126 414H196V365H321'],
  ['hey', 96, 209, 'M126 192H195V257H330'],
]
export const exclamation = 'FUTURE!'
export function map(revision: string, poses: string, renderer: string, paint: string) {
  const lines = nodes
    .map(
      ([id, , , wire], i) =>
        `<g class="arc" data-key="${id}" style="--pulse:${apps[id].color};--delay:-${i * 1.017}s"><path d="${wire}"/><path class="point" d="${wire}" pathLength="100"/></g>`,
    )
    .join('')
  const cards = nodes
    .map(
      ([id, x, y]) =>
        `<a class="satellite" data-node="${id}" href="#app/${id}" aria-label="${apps[id].name}" data-tip="${apps[id].summary}" style="--x:${x / 8}%;--y:${y / 6.32}%">${tile(id)}<span class="node-name">${apps[id].name}</span></a>`,
    )
    .join('')
  return `<div class="map-wrap"><div class="system" role="group" aria-label="Explore eight featured apps">
 <svg class="wires" viewBox="0 0 800 632" preserveAspectRatio="none" fill="none" aria-hidden="true">${lines}</svg>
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
