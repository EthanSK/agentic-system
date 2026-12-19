// App placement, wire paths and workflow illustrations for the static page. — GPT-6.3 Astra
import { apps } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
import { icon, tile } from '../src/library.ts'

export const emblem = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 57 53"><path d="M1 10 46 1 53 41 9 50Z" fill="#59deca"/><path d="M38 39 55 32 46 52Z" fill="#ff838f"/><g stroke="#14151a" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="M16 18 7 26 17 31M34 12 23 39M41 16 51 22 42 31"/></g></svg>`
// Each wire has its own curve. Links stay upright inside the crooked cards. — GPT-6.3 Astra
export const nodes: [AppId, number, number, string][] = [
  ['flow', 262, 78, 'C232 166 377 161 368 278'],
  ['codex', 523, 75, 'C527 171 429 173 433 276'],
  ['bridge', 691, 212, 'C573 206 610 317 446 302'],
  ['fleet', 690, 401, 'C547 434 593 345 423 332'],
  ['dj', 510, 548, 'C459 463 534 438 431 369'],
  ['wand', 264, 545, 'C243 413 352 461 358 361'],
  ['mouse', 105, 404, 'C168 339 222 422 329 336'],
  ['hey', 106, 214, 'C201 248 268 188 351 295'],
]
export const star = `<svg aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"><path d="M33 2Q35 29 60 32Q35 34 31 62Q28 35 4 31Q29 29 33 2Z"/></svg>`
export function map() {
  const lines = nodes
    .map(([id, x, y, d], i) => {
      const wire = 'M' + x + ' ' + y + ' ' + d
      return `<g class="arc" data-key="${id}" style="--tint:${apps[id].color};--delay:-${i * 1.09}s"><path d="${wire}"/><path d="${wire}" pathLength="100" class="point"/></g>`
    })
    .join('')
  const cards = nodes
    .map(
      ([id, x, y]) =>
        `<a class="satellite" data-node="${id}" href="#app/${id}" aria-label="${apps[id].name}" data-tip="${apps[id].summary}" style="--x:${x / 8}%;--y:${y / 6.4}%;--tint:${apps[id].color}">${tile(id)}<span class="node-name">${apps[id].name}</span></a>`,
    )
    .join('')
  return `<div class="map-wrap"><div class="system" role="group" aria-label="Explore eight featured apps">
 <svg class="wires" preserveAspectRatio="none" viewBox="0 0 800 640" fill="none" aria-hidden="true">
 <g stroke-linecap="round">${lines}</g>
 <g stroke="currentColor" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round">
 <path d="M92 85q18 -2 19 -21q-1 18 17 21q-17 1 -19 21q-1 -19 -17 -21Z M626 537q13 -1 15 -17q0 13 14 16q-14 2 -15 17q-2 -14 -14 -16Z"/>
 <path d="M67 289 l18 9 -16 12 18 9 -16 12M719 290l15 6 -12 10 14 9 -12 9"/>
 <path d="M386 103l-6 14m28 -15l-10 16 m-7 412l-9 -17m22 13l-10 -18"/>
 </g>
 <g font-family="Plex, monospace" fill="currentColor" font-size="26" font-weight="500" aria-hidden="true">
 <text transform="translate(634 97) rotate(14)">&lt;/&gt;</text><text transform="translate(97 549) rotate(-12)">{ }</text><text transform="translate(546 365) rotate(12)">++</text><text transform="translate(206 338) rotate(-14)">[ ]</text></g>
 </svg>
 <div class="power"><img width="816" height="816" src="media/terminal.webp" fetchpriority="high" alt=""></div>${cards}
 </div><div class="map-caption"><span>${icon('mouse-pointer-2', 15)} Select an app to explore</span><button type="button" id="motion" aria-label="Pause animation" data-tip="Stop movement on the app map">${icon('pause', 14)}</button></div></div>`
}
export function illustration(id: string) {
  let picture = ''
  if (id === 'voice') {
    for (let i = -35; i <= 35; i++) {
      const u = Math.abs(i),
        h = (0.12 + 0.88 * Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.23))) * (68 - u * 1.34)
      picture += `<path d="M${220 + i * 6} ${82 - h}v${2 * h}" opacity="${1 - u / 44}" stroke-width="2.7"/>`
    }
    picture +=
      `<circle cx="220" cy="82" r="43" fill="#fffefa" stroke-width="3.2"/><circle cx="220" cy="82" r="36" fill="currentColor" opacity=".15"/><rect x="212" y="61" width="16" height="29" rx="8" fill="currentColor"/><path stroke-width="3" d="M205 82a15 15 0 0 0 30 0m-15 0v9m-7 0h14" transform="translate(0 0)"/>`.replace(
        'm-15 0v9m-7 0h14',
        'M220 97v8m-7 0h14',
      )
  } else if (id === 'machines') {
    const laptop = `<rect x="-57" y="-42" width="114" height="75" rx="7" fill="#fffefa" stroke-width="3"/><rect x="-52" y="-37" width="104" height="64" rx="3" fill="currentColor" opacity=".06"/><path d="M-67 35H67l-5 5H-62Z" fill="currentColor" stroke="none"/><path stroke-width="3" d="m-19-16 11 10-11 10m20 0h17"/>`
    picture = `<g transform="translate(108 82)">${laptop}</g><g transform="translate(332 82)">${laptop}</g><path d="M166 74h108m-108 16h108" stroke-dasharray="3 6"/><path d="m260 68 7 6-7 6m-80 4-7 6 7 6" stroke-width="2"/><circle cx="220" cy="82" r="11" fill="currentColor"/><path d="m215 82 4 4 6-8" stroke="#fffefa" stroke-width="2.5"/>`
  } else {
    const keys = Array.from(
      { length: 12 },
      (_, i) =>
        `<rect x="${-32 + (i % 3) * 10}" y="${-7 + Math.floor(i / 3) * 12}" width="7" height="9" rx="2" fill="${i === 4 || i === 7 ? 'currentColor' : 'none'}"/>`,
    ).join('')
    picture = `<g transform="translate(149 82) rotate(-23)"><rect x="-41" y="-61" width="82" height="122" rx="38" fill="#fffefa" stroke-width="2"/><path d="M-39-13Q4-26 39-13M0-61V-21"/><rect x="-6" y="-47" width="12" height="22" rx="6" fill="currentColor"/>${keys}</g>
  <path d="M197 81h46m-9-7 9 7-9 7" stroke-width="2"/>
  <g transform="translate(265 44)"><rect width="85" height="76" rx="9" fill="#fffefa"/>
  <path d="M12 18H73M12 57H64" opacity=".6" stroke-width="3"/>
  <path d="M12 32h9m-5-4v8m12-4h43" stroke="#006650" stroke-width="2.8"/><path d="M12 44h9m7 0h31" stroke="#b62357" stroke-width="2.8"/></g>`
  }
  return `<svg viewBox="0 0 440 165" class="drawing" aria-hidden="true"><g stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" fill="none">${picture}</g></svg>`
}
