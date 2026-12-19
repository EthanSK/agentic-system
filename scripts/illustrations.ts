// App placement, orbit curves and workflow illustrations for the static page. — GPT-6.3 Astra
import { apps } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
import { icon, tile } from '../src/library.ts'

export const emblem = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" fill="none"><defs><linearGradient id="ring" x2="1" y2="1"><stop stop-color="#7febff"/><stop offset=".52" stop-color="#93a2ff"/><stop offset="1" stop-color="#c181ff"/></linearGradient></defs><g stroke="url(#ring)" stroke-width="2.25">${[0, 60, 120].map((a) => `<ellipse cx="22" cy="22" rx="8.6" ry="20" transform="rotate(${a + 30} 22 22)"/>`).join('')}</g><circle cx="22" cy="22" r="3.5" fill="#e4edff"/></svg>`
export const nodes: [AppId, number, number][] = [
  ['flow', 263, 81],
  ['codex', 532, 78],
  ['bridge', 690, 209],
  ['fleet', 688, 399],
  ['dj', 533, 528],
  ['wand', 270, 530],
  ['mouse', 112, 401],
  ['hey', 109, 206],
]
export function map() {
  const paths = nodes
    .map(([id, x, y], i) => {
      const dx = x - 400,
        dy = y - 310
      const d = `M${x} ${y} Q${400 + 0.66 * dx + 0.19 * dy} ${310 + 0.66 * dy - 0.19 * dx},400 310`
      return `<g class="arc" data-key="${id}" style="--tint:${apps[id].color};--delay:-${i * 1.21}s"><path d="${d}"/><path class="signal" d="${d}" pathLength="100"/><path class="point" d="${d}" pathLength="100"/></g>`
    })
    .join('')
  const satellites = nodes
    .map(
      ([id, x, y]) =>
        `<a class="satellite" href="#app/${id}" aria-label="${apps[id].name}" data-node="${id}" data-tip="${apps[id].summary}" style="--x:${x / 8}%;--y:${y / 6.4}%;--tint:${apps[id].color}">${tile(id)}<span class="node-name">${apps[id].name}</span></a>`,
    )
    .join('')
  return `<div class="map-wrap"><div class="system" role="group" aria-label="Explore eight featured apps">
 <svg class="wires" viewBox="0 0 800 640" fill="none" aria-hidden="true">
 <defs><linearGradient id="rail"><stop stop-color="#6acbff"/><stop offset=".5" stop-color="#6b8eff"/><stop offset="1" stop-color="#bd86ff"/></linearGradient></defs>
 <g stroke="url(#rail)">
 <ellipse cx="400" cy="310" rx="317" ry="241" opacity=".42"/>
 <ellipse cx="400" cy="310" rx="341" ry="266" opacity=".36" stroke-dasharray="1 6"/>
 <ellipse cx="400" cy="310" rx="384" ry="179" transform="rotate(-21 400 310)" opacity=".2"/>
 <ellipse cx="400" cy="310" rx="355" ry="161" transform="rotate(23 400 310)" opacity=".2"/>
 <ellipse cx="400" cy="310" rx="222" ry="181" opacity=".32" stroke-dasharray="2 7"/>
 </g>
 <g fill="#aaafff">${[
   [400, 69],
   [83, 310],
   [717, 310],
   [400, 551],
   [139, 174],
   [659, 449],
   [596, 120],
   [188, 489],
 ]
   .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.7"/><circle cx="${x}" cy="${y}" r="5.5" opacity=".13"/>`)
   .join('')}</g>
 ${paths}</svg><div class="power"><img width="1056" height="1056" src="media/core.webp" fetchpriority="high" alt=""></div>
 ${satellites}
 </div><div class="map-caption"><span>${icon('mouse-pointer-2', 15)} Select an app to explore</span><button type="button" id="motion" aria-label="Pause animation" data-tip="Stop movement on the app map">${icon('pause', 14)}</button></div></div>`
}

export function illustration(id: string) {
  const dots = `<defs><pattern id="dots-${id}" width="13" height="13" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".85" fill="currentColor" opacity=".29"/></pattern><linearGradient id="line-${id}" x2=".75" y2="1"><stop stop-color="currentColor"/><stop offset="1" stop-color="currentColor" stop-opacity=".26"/></linearGradient></defs><rect width="440" height="165" fill="url(#dots-${id})"/>`
  let picture = ''
  if (id === 'voice') {
    for (let i = -35; i <= 35; i++) {
      const u = Math.abs(i),
        h = (0.12 + 0.88 * Math.abs(Math.sin(i * 0.47) * Math.cos(i * 0.23))) * (68 - u * 1.34)
      picture += `<path d="M${220 + i * 6} ${82 - h}v${2 * h}" opacity="${1 - u / 44}" stroke-width="2.7"/>`
    }
    picture +=
      `<circle cx="220" cy="82" r="43" fill="#17193d" stroke-width="1.3"/><circle cx="220" cy="82" r="36" fill="currentColor" opacity=".15"/><rect x="212" y="61" width="16" height="29" rx="8" fill="currentColor"/><path stroke-width="3" d="M205 82a15 15 0 0 0 30 0m-15 0v9m-7 0h14" transform="translate(0 0)"/>`.replace(
        'm-15 0v9m-7 0h14',
        'M220 97v8m-7 0h14',
      )
  } else if (id === 'machines') {
    const laptop = `<rect x="-57" y="-42" width="114" height="75" rx="7" fill="#0a1d30" stroke-width="1.7"/><rect x="-52" y="-37" width="104" height="64" rx="3" fill="currentColor" opacity=".09"/><path d="M-67 35H67l-5 5H-62Z" fill="currentColor" stroke="none"/><path stroke-width="3" d="m-19-16 11 10-11 10m20 0h17"/>`
    picture = `<g transform="translate(108 82)">${laptop}</g><g transform="translate(332 82)">${laptop}</g><path d="M166 74h108m-108 16h108" stroke-dasharray="3 6"/><path d="m260 68 7 6-7 6m-80 4-7 6 7 6" stroke-width="2"/><circle cx="220" cy="82" r="11" fill="currentColor"/><path d="m215 82 4 4 6-8" stroke="#10273a" stroke-width="2.5"/>`
  } else {
    const keys = Array.from(
      { length: 12 },
      (_, i) =>
        `<rect x="${-32 + (i % 3) * 10}" y="${-7 + Math.floor(i / 3) * 12}" width="7" height="9" rx="2" fill="${i === 4 || i === 7 ? 'currentColor' : 'none'}"/>`,
    ).join('')
    picture = `<g transform="translate(149 82) rotate(-23)"><rect x="-41" y="-61" width="82" height="122" rx="38" fill="#1d1634" stroke-width="2"/><path d="M-39-13Q4-26 39-13M0-61V-21"/><rect x="-6" y="-47" width="12" height="22" rx="6" fill="currentColor"/>${keys}</g>
  <path d="M197 81h46m-9-7 9 7-9 7" stroke-width="2"/>
  <g transform="translate(265 44)"><rect width="85" height="76" rx="9" fill="#19172c"/>
  <path d="M12 18H73M12 57H64" opacity=".6" stroke-width="3"/>
  <path d="M12 32h9m-5-4v8m12-4h43" stroke="#7df3bf" stroke-width="2.8"/><path d="M12 44h9m7 0h31" stroke="#ff9eb1" stroke-width="2.8"/></g>`
  }
  return `<svg viewBox="0 0 440 165" class="drawing" aria-hidden="true">${dots}<g stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" fill="none">${picture}</g></svg>`
}
