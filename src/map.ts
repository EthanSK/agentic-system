// The parts of the map that both the first page script and the 3D view move. — Claude Opus 5.6
import { bonds } from './wiring.ts'
import type { Place } from './wiring.ts'

export function place(element: HTMLElement, { x, y }: Place, height: number) {
  element.style.setProperty('--x', x / 8 + '%')
  element.style.setProperty('--y', (y / height) * 100 + '%')
}

// Keep the lines between apps attached while the apps slide around the sculpture.
export function arrange(system: HTMLElement, at: Record<string, Place>, height: number) {
  const { branches, lines } = bonds(at, height)
  for (const [id, spot] of Object.entries(branches))
    place(system.querySelector<HTMLElement>('[data-branch="' + id + '"]')!, spot, height)
  system.querySelector('.bonds')!.setAttribute('viewBox', '0 0 800 ' + height)
  for (const { key, path, joint } of lines) {
    for (const line of system.querySelectorAll('[data-bond="' + key + '"] path')) line.setAttribute('d', path)
    place(system.querySelector<HTMLElement>('[data-joint="' + key + '"]')!, joint, height)
  }
}

function distance(path: string, x: number, y: number) {
  const values = path.match(/-?[\d.]+/g)!.map(Number)
  let nearest = Infinity
  for (let i = 2; i < values.length; i += 2) {
    const [ax, ay, bx, by] = values.slice(i - 2, i + 2)
    const dx = bx - ax,
      dy = by - ay
    const along = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    nearest = Math.min(nearest, Math.hypot(x - ax - along * dx, y - ay - along * dy))
  }
  return nearest
}

// Find the line under the pointer without laying anything over the sculpture or the apps.
// A line between two apps answers with its joint. A wire to the sculpture answers with its app.
export function lineAt(
  system: HTMLElement,
  event: MouseEvent,
  reach = 9,
  target = event.target,
): HTMLElement | null {
  if (!(target instanceof Element) || !system.contains(target) || target.closest('a,.joint')) return null
  const box = system.getBoundingClientRect()
  const scale = 800 / box.width
  const x = (event.clientX - box.left) * scale,
    y = (event.clientY - box.top) * scale
  let nearest = reach * scale,
    found: HTMLElement | null = null
  const consider = (line: string, owner: HTMLElement) => {
    const gap = distance(system.querySelector(line + ' path')!.getAttribute('d')!, x, y)
    if (gap >= nearest) return
    nearest = gap
    found = owner
  }
  for (const joint of system.querySelectorAll<HTMLElement>('.joint'))
    consider('[data-bond="' + joint.dataset.joint + '"]', joint)
  // The blocks cover the end of each wire and have their own controls.
  if (Math.max(Math.abs(x - 400), Math.abs(y - (box.height * scale) / 2)) > 186)
    for (const app of system.querySelectorAll<HTMLElement>('[data-node]'))
      consider('[data-key="' + app.dataset.node + '"]', app)
  return found
}
