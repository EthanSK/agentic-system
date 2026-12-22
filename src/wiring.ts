// Each app has a permanent socket on a specific Blender part. Coordinates use its
// local half-extents: +/-1 is the surface, 0 is the middle of that axis. — GPT-6.3 Astra
import type { AppId } from './apps.ts'

type Triple = [number, number, number]
type Edge = 'top' | 'left' | 'right' | 'bottom'
// The lowest, resting and highest place an app can take along its edge of the map.
type Slide = [number, number, number]
// The map is 800 × 632 units, or 800 × 800 on a phone. Neighbours sit beside the
// apps they work with, so most connections are short. — Claude Opus 5.6
type Port = [AppId, string, Triple, Edge, Slide, Slide]
export const nodes: Port[] = [
  ['flow', 'Crown', [-0.62, 0.18, 1], 'top', [174, 225, 255], [160, 205, 234]],
  ['codex', 'Crown', [0.63, 0.13, 1], 'top', [535, 543, 564], [473, 473, 473]],
  ['reply', 'Side plate', [1, -0.38, 0.02], 'right', [183, 209, 248], [257, 284, 310]],
  ['bridge', 'Keel', [1, -0.32, -0.1], 'right', [384, 431, 449], [490, 524, 543]],
  ['fleet', 'Return flange', [0.18, -0.32, -1], 'bottom', [506, 543, 626], [506, 543, 626]],
  ['git', 'Lower return', [-0.55, -0.2, -1], 'bottom', [238, 257, 294], [266, 272, 294]],
  ['mouse', 'Transverse', [-1, -0.33, 0.06], 'left', [384, 431, 449], [490, 524, 543]],
  ['hey', 'Top yoke', [-1, -0.42, 0.14], 'left', [183, 209, 248], [257, 284, 310]],
]
export const reach = 0.076
export type Pin = { x: number; y: number; z: number }
type MeshData = { parts: { name: string; points: number[] }[]; poses: number[][][] }

// Derive the resting layout for both static HTML and the interactive view from
// the exported vertices and the very first Blender pose. — GPT-6.3 Astra
export function attachments(model: MeshData) {
  return nodes.map(([id, name, spot, edge, wide, compact]) => {
    const part = model.parts.findIndex((p) => p.name === name)
    if (part < 0) throw Error('Missing socket surface: ' + name)
    const { points } = model.parts[part]
    const local = spot.map((v, k) => {
      let min = Infinity,
        max = -Infinity
      for (let i = k; i < points.length; i += 5) {
        min = Math.min(min, points[i])
        max = Math.max(max, points[i])
      }
      return (min + max + v * (max - min)) / 2
    }) as Triple
    const matrix = model.poses[0][part]
    const axis = (k: number) =>
      matrix[k] * local[0] + matrix[k + 4] * local[1] + matrix[k + 8] * local[2] + matrix[k + 12]
    const rest = { x: axis(0), y: axis(1), z: axis(2) }
    const normal = spot.map((v) => (Math.abs(v) === 1 ? v : 0)) as Triple
    const outward = (k: number) => matrix[k] * normal[0] + matrix[k + 4] * normal[1] + matrix[k + 8] * normal[2]
    const length = Math.hypot(outward(0), outward(1), outward(2))
    const tip = {
      x: rest.x + (reach * outward(0)) / length,
      y: rest.y + (reach * outward(1)) / length,
      z: rest.z + (reach * outward(2)) / length,
    }
    return { id, part, local, normal, edge, wide, compact, rest, tip }
  })
}
export type Socket = ReturnType<typeof attachments>[number]
type Point = [number, number]
const trace = (points: Point[]) =>
  points.map(([a, b], i) => (i ? 'L' : 'M') + a.toFixed(2) + ' ' + b.toFixed(2)).join('')
const between = (low: number, value: number, high: number) => Math.max(low, Math.min(high, value))

// Route the moving end of each wire to the matching app. The outer ends slide
// with the projection along their own edge so the links stay readable
// and selectable, even when several sockets line up in a side view. — GPT-6.3 Astra
export function route(socket: Socket, pin: Pin, stem: Pin, height = 632, side = 392, lettering = false) {
  const { id, rest, edge, tip, wide, compact } = socket
  const vertical = edge === 'top' || edge === 'bottom'
  const sign = edge === 'top' || edge === 'left' ? -1 : 1
  const phone = height > 700
  const hub = id === 'codex'
  const cx = 400,
    cy = height / 2
  const [low, home, high] = phone ? compact : wide
  const dx = (pin.x - rest.x) * side,
    dy = (rest.y - pin.y) * side
  const depth = pin.z - rest.z
  const travel = vertical ? dx + (stem.x - tip.x) * side * 0.28 : dy + (tip.y - stem.y) * side * 0.28
  // Ease towards either end of the slide. An app can never reach its neighbour.
  const push = (travel * 0.94 + depth * sign * 94) / (vertical ? 83 : phone ? 42 : 50)
  const eased = home + (push > 0 ? high - home : home - low) * Math.tanh(push)
  const stop = lettering && id === 'flow' ? Math.min(243, eased) : eased
  const margin = vertical ? (phone ? 86 : 60) : 100
  const tx = vertical ? stop : cx + sign * (cx - margin)
  const ty = vertical ? cy + sign * (cy - margin) : stop
  const px = cx + pin.x * side,
    py = cy - pin.y * side
  // Taper the last segment when the face is turning away from its app.
  // This prevents a wire from doubling back over its own end. — GPT-6.3 Astra
  const extent = between(0, 0.9 + (sign * (vertical ? pin.y - stem.y : stem.x - pin.x)) / reach, 1)
  const sx = px + (stem.x - pin.x) * side * extent
  const sy = Math.max(lettering ? cy - side * 0.249 : 0, py - (stem.y - pin.y) * side * extent)
  // Come out of the inside edge of the tile, clear of the caption. The Codex
  // plate is wide enough for its wire to drop straight onto the socket. — GPT-6.3 Astra
  const top = ty - (phone ? 61 : 47)
  const x = hub
    ? lettering
      ? 562
      : between(tx - 80, sx, tx + 20)
    : vertical
      ? tx
      : tx - sign * (phone ? 36 : 31)
  const y = hub ? floor(phone) : vertical ? (sign < 0 ? ty + (phone ? 86 : 61) : top) : ty - (phone ? 24 : 16)
  let bend = vertical ? y + (sy - y) * (home < cx ? 0.32 : 0.54) : x + (sx - x) * 0.4
  if (lettering) {
    // Pass underneath the lettering or outside it, even in a reverse view.
    if (edge === 'top') bend = cy - side * 0.25 + (home < cx ? 0 : 10)
    if (!vertical) bend = cx + sign * Math.max(157, sign * (bend - cx))
  }
  const path = trace(
    vertical
      ? [
          [x, y],
          [x, bend],
          [sx, bend],
          [sx, sy],
          [px, py],
        ]
      : [
          [x, y],
          [bend, y],
          [bend, sy],
          [sx, sy],
          [px, py],
        ],
  )
  return { x: tx, y: ty, path, px, py }
}
// Lines start just inside the bottom of the Codex plate.
const floor = (phone: boolean) => (phone ? 140 : 84)

export type Place = { x: number; y: number }
// The connections between two apps. Each line runs in the direction of the handoff and
// has a square joint on it. Model Bar and Magic Wand hang off the app they work with,
// so their places follow it. Offsets match the tile sizes in style.css. — Claude Opus 5.6
export function bonds(at: Record<string, Place>, height = 632) {
  const { flow, codex, reply, bridge, fleet, git, mouse, hey } = at
  const phone = height > 700
  const middle = height / 2
  // Distances from the centre of an app to its icon, the icon's edge and the end of its label.
  const core = phone ? -24 : -14.4,
    half = phone ? 33 : 32,
    small = phone ? 28 : 25,
    foot = phone ? 82 : 53
  const plate = phone ? 145 : 96
  const model = { x: codex.x + (phone ? 239 : 169), y: codex.y },
    wand = { x: phone ? 82 : 69, y: git.y }
  const roof = flow.y + core,
    sill = git.y + core,
    shelf = reply.y + core - 20
  // Two long lines run down the gutters beside the sculpture.
  const left = between(phone ? 178 : 160, flow.x - 24, 198),
    right = phone ? 590 : 602
  const tap = codex.x + (phone ? 139 : 92),
    drop = mouse.x + (phone ? 66 : 50)
  const line = (from: AppId, to: AppId, points: Point[], segment = 0) => {
    const [a, b] = points.slice(segment, segment + 2)
    return {
      key: from + '-' + to,
      from,
      to,
      path: trace(points),
      joint: { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 },
    }
  }
  return {
    branches: { model, wand },
    lines: [
      // Hey Mac also controls Codex Voice directly. Leave room below the Agent Flow label.
      line(
        'hey',
        'codex',
        [
          [hey.x + half, hey.y + core],
          [hey.x + half, phone ? 182 : 118],
          [flow.x + 76, phone ? 182 : 118],
          [flow.x + 76, phone ? 182 : 94],
          [codex.x - plate + 20, phone ? 182 : 94],
          [codex.x - plate + 20, floor(phone)],
        ],
        3,
      ),
      line('hey', 'mouse', [
        [hey.x - 22, hey.y + foot],
        [mouse.x - 22, mouse.y + core - half],
      ]),
      line('hey', 'flow', [
        [hey.x, hey.y + core - half],
        [hey.x, roof],
        [flow.x - half, roof],
      ]),
      line(
        'mouse',
        'flow',
        [
          [mouse.x, mouse.y + core - half],
          [mouse.x, middle],
          [left, middle],
          [left, flow.y + foot],
        ],
        1,
      ),
      line('flow', 'codex', [
        [flow.x + half, roof],
        [codex.x - plate, roof],
      ]),
      line('model', 'codex', [
        [model.x - small, roof],
        [codex.x + plate, roof],
      ]),
      line(
        'reply',
        'codex',
        [
          [reply.x - small, shelf],
          [tap, shelf],
          [tap, floor(phone)],
        ],
        1,
      ),
      line(
        'codex',
        'bridge',
        [
          [right, floor(phone)],
          [right, middle],
          [bridge.x, middle],
          [bridge.x, bridge.y + core - half],
        ],
        1,
      ),
      line(
        'bridge',
        'fleet',
        [
          [bridge.x, bridge.y + foot],
          [bridge.x, sill],
          [fleet.x + half, sill],
        ],
        1,
      ),
      line(
        'mouse',
        'git',
        [
          [drop, mouse.y + foot],
          [drop, sill],
          [git.x - half, sill],
        ],
        1,
      ),
      line('wand', 'mouse', [
        [wand.x, wand.y + core - small],
        [wand.x, mouse.y + foot],
      ]),
    ],
  }
}
