// The browser side of the film set. demo.html holds the layout and scenes.ts decides what happens.
// This file supplies the camera, the pointer, text selection and a clock that capture.ts steps by hand.
import { apps, colours, foreground } from '../src/apps.ts'
import { films, pose, write } from './scenes.ts'
import type { Film, Scene } from './scenes.ts'
import { follow, present, ramp, settle, spoken } from './storyboard.ts'
import type { Beat } from './storyboard.ts'

export type Point = { x: number; y: number }
export type View = Point & { zoom: number }
type Leg<T> = readonly [at: number, seconds: number, to: T]

function find<T extends Element = HTMLElement>(selector: string, within: ParentNode = document) {
  const el = within.querySelector<T>(selector)
  if (!el) throw Error('The film set has no ' + selector)
  return el
}
const world = find('#world'),
  wall = find('#wall'),
  set = find('#set'),
  cursor = find<SVGSVGElement>('#cursor'),
  ring = find('#ring'),
  tags = find('#tags'),
  progress = find('#progress')
for (const [name, colour] of Object.entries(colours))
  document.documentElement.style.setProperty('--' + name, colour)

// Each film is a template. Shared pieces such as the page and the editor are stamped into its slots.
function stamp(id: string): DocumentFragment {
  const copy = document.importNode(find<HTMLTemplateElement>('template#' + id).content, true)
  for (const slot of copy.querySelectorAll<HTMLElement>('[data-part]')) slot.append(stamp(slot.dataset.part!))
  return copy
}

// Four columns run back from the front of the mouse, with 5 and 8 next to each other in the middle row.
const thumbGrid = [3, 6, 9, 12, 2, 5, 8, 11, 1, 4, 7, 10]
const microphone =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M9 6a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 11v1a7 7 0 0 0 14 0v-1M12 19v4"/></svg>'
function buildKeys() {
  for (const grid of set.querySelectorAll('.keys')) {
    const mirrored = grid.closest('.left-hand') !== null
    for (const i of thumbGrid.keys()) {
      const number = thumbGrid[mirrored ? i + 3 - 2 * (i % 4) : i]
      const key = document.createElement('b')
      key.dataset.key = String(number)
      if (grid.closest('.numbered')) key.textContent = String(number)
      grid.append(key)
    }
    if (!grid.closest('.numbered')) {
      // Agentic Mouse puts speech on top, separate from the twelve thumb controls.
      const top = document.createElement('b')
      top.className = 'speech-key'
      top.innerHTML = microphone
      grid.parentElement!.querySelector('.lid')!.append(top)
    }
  }
  for (const wave of set.querySelectorAll<HTMLElement>('[data-bars]'))
    for (let i = 0; i < Number(wave.dataset.bars); i++) wave.append(document.createElement('u'))
}

function camera(t: number, from: View, legs: readonly Leg<View>[]) {
  const axis = (key: keyof View) =>
    follow(
      t,
      from[key],
      legs.map(([at, seconds, to]) => [at, seconds, to[key]] as const),
    )
  const x = axis('x'),
    y = axis('y'),
    zoom = axis('zoom')
  world.style.transform = `translate(640px, 360px) scale(${zoom}) translate(${-x}px, ${-y}px)`
  // The painted slabs sit further back, so they move less than the windows.
  wall.style.transform = `translate(640px, 360px) scale(${1 + (zoom - 1) * 0.4}) translate(${-640 - (x - 640) * 0.3}px, ${-360 - (y - 360) * 0.3}px)`
}

function pointer(
  t: number,
  from: Point,
  legs: readonly Leg<Point>[],
  presses: readonly number[] = [],
  hidden: readonly (readonly [from: number, until: number])[] = [],
) {
  const axis = (key: keyof Point) =>
    follow(
      t,
      from[key],
      legs.map(([at, seconds, to]) => [at, seconds, to[key]] as const),
    )
  const x = axis('x'),
    y = axis('y')
  const down = presses.some((at) => t >= at - 0.07 && t < at + 0.13)
  const away = Math.max(0, ...hidden.map(([a, b]) => ramp(t, a, 0.2) * (1 - ramp(t, b - 0.2, 0.2))))
  cursor.style.transform = `translate(${x}px, ${y}px) scale(${down ? 0.82 : 1})`
  cursor.style.opacity = String(1 - away)
  const age = Math.min(1, ...presses.filter((at) => t >= at).map((at) => ramp(t, at, 0.45)))
  ring.style.transform = `translate(${x}px, ${y}px) scale(${0.35 + 1.1 * settle(age)})`
  ring.style.opacity = String((1 - age) * (1 - away))
}

// Positions are read once while the camera is square to the set.
function spot(el: Element, across = 0.5, down = 0.5): Point {
  const box = el.getBoundingClientRect()
  return { x: box.left + box.width * across, y: box.top + box.height * down }
}

// Select the page’s own text up to the pointer, one character at a time.
function highlighter(el: HTMLElement) {
  const words = el.firstChild
  if (!(words instanceof Text)) throw Error('Only plain text can be highlighted')
  const range = document.createRange()
  const edges = Array.from({ length: words.length }, (_, i) => {
    range.setStart(words, i)
    range.setEnd(words, i + 1)
    return range.getBoundingClientRect().right
  })
  return (x: number | null) => {
    const selection = document.getSelection()
    const text = el.firstChild
    const count = x === null ? 0 : edges.filter((edge) => edge <= x + 4).length
    if (text && count) selection?.setBaseAndExtent(text, 0, text, count)
    else selection?.removeAllRanges()
  }
}

function wave(el: HTMLElement, t: number, level: number) {
  const breath = 0.45 + 0.55 * Math.abs(Math.sin(t * 5.3) * Math.cos(t * 2.1 + 0.6))
  for (const [i, bar] of Array.from(el.children).entries()) {
    const ripple = Math.abs(Math.sin(i * 1.73 + t * 8.2) * Math.cos(i * 0.47 - t * 4.4))
    ;(bar as HTMLElement).style.transform = `scaleY(${0.08 + 0.92 * level * breath * ripple})`
  }
}

function prepare(beats: Beat[], total: number) {
  const beat = (scene: Scene) => {
    const found = beats.find((b) => b.scene === scene)
    if (!found) throw Error('This film has no ' + scene + ' scene')
    return found
  }
  return {
    total,
    camera,
    pointer,
    spot,
    highlighter,
    wave,
    get: <T extends Element = HTMLElement>(selector: string) => find<T>(selector, set),
    all: (selector: string) => Array.from(set.querySelectorAll<HTMLElement>(selector)),
    start: (scene: Scene) => beat(scene).start,
    // The moment a phrase is spoken. A script edit that drops the phrase stops the render.
    at(scene: Scene, phrase: string) {
      const found = beat(scene)
      const position = found.text.indexOf(phrase)
      if (position < 0) throw Error('“' + phrase + '” is missing from the ' + scene + ' narration')
      return spoken(found, position)
    },
  }
}
export type Stage = ReturnType<typeof prepare>

let film: Film
let furniture: (t: number) => void
function dress(beats: Beat[], total: number) {
  const labels = beats.map(({ app, title }) => {
    const tag = document.importNode(find<HTMLTemplateElement>('template#tag').content, true)
    const { name, color } = apps[app]
    const box = find('.tag', tag)
    box.style.setProperty('--tint', color)
    box.style.setProperty('--face', foreground(color))
    find<HTMLImageElement>('img', box).src = 'icons/' + app + '.webp'
    find('b', box).textContent = name
    find('span', box).textContent = title
    return box
  })
  tags.replaceChildren(...labels)
  const until = (i: number) => beats[i + 1]?.start ?? total
  const bars = beats.map((b, i) => {
    const item = document.createElement('li')
    item.style.flex = String(until(i) - b.start)
    const bar = document.createElement('i')
    item.append(bar)
    progress.append(item)
    return bar
  })
  const digits = set.querySelectorAll('.digits'),
    hands = set.querySelectorAll('.hand'),
    carets = set.querySelectorAll<HTMLElement>('.caret'),
    recorders = set.querySelectorAll<HTMLElement>('.flow')
  return (t: number) => {
    for (const [i, label] of labels.entries()) {
      const last = i === labels.length - 1
      const shown = present(t, i ? beats[i].start + 0.12 : -0.6, last ? Infinity : until(i) - 0.32)
      pose(label, { y: -92 * (1 - shown), alpha: shown > 0.01 ? 1 : 0 })
    }
    for (const [i, bar] of bars.entries())
      bar.style.transform = `scaleX(${ramp(t, beats[i].start, until(i) - beats[i].start)})`
    // Tiny Timer keeps real time wherever it appears.
    const left = Math.ceil(1500 - t)
    const clock = Math.floor(left / 60) + ':' + String(left % 60).padStart(2, '0')
    for (const el of digits) write(el, clock)
    for (const el of hands) el.setAttribute('transform', `rotate(${t * 6} 100 100)`)
    for (const el of carets) el.style.opacity = t % 1 < 0.58 ? '1' : '0'
    for (const el of recorders) el.style.setProperty('--spin', t * 65 + 'deg')
  }
}

const faces = ['700 40px Display', '400 20px Michroma', '500 20px Plex']
const director = {
  // Returns the time of the frame that works best as a poster.
  async load(id: string, beats: Beat[], total: number): Promise<number> {
    for (const face of faces) {
      const loaded = await document.fonts.load(face)
      if (!loaded.length) throw Error('Could not load ' + face)
    }
    document.body.dataset.film = id
    world.style.transform = wall.style.transform = 'none'
    set.replaceChildren(stamp(id))
    progress.replaceChildren()
    buildKeys()
    furniture = dress(beats, total)
    await Promise.all(Array.from(document.images, (image) => image.decode()))
    film = films[id](prepare(beats, total))
    return film.poster
  },
  draw(t: number): void {
    film.draw(t)
    furniture(t)
  },
}
declare global {
  interface Window {
    director: typeof director
  }
}
window.director = director
