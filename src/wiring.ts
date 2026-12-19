// Each app has a permanent socket on a specific Blender part. Coordinates use its
// local half-extents: +/-1 is the surface, 0 is the middle of that axis. — GPT-6.3 Astra
import type { AppId } from './apps.ts'

type Triple = [number, number, number]
type Edge = 'top' | 'left' | 'right' | 'bottom'
type Port = [AppId, string, Triple, Edge, number]
export const nodes: Port[] = [
  ['flow', 'Crown', [-0.62, 0.18, 1], 'top', 257],
  ['codex', 'Crown', [0.63, 0.13, 1], 'top', 543],
  ['bridge', 'Side plate', [1, -0.38, 0.02], 'right', 209],
  ['fleet', 'Keel', [1, -0.32, -0.1], 'right', 431],
  ['dj', 'Return flange', [0.18, -0.32, -1], 'bottom', 543],
  ['wand', 'Lower return', [-0.55, -0.2, -1], 'bottom', 257],
  ['mouse', 'Transverse', [-1, -0.33, 0.06], 'left', 431],
  ['hey', 'Top yoke', [-1, -0.42, 0.14], 'left', 209],
]
export const reach = 0.076
export type Pin = { x: number; y: number; z: number }
type MeshData = { parts: { name: string; points: number[] }[]; poses: number[][][] }

// Derive the resting layout for both static HTML and the interactive view from
// the exported vertices and the very first Blender pose. — GPT-6.3 Astra
export function attachments(model: MeshData) {
  return nodes.map(([id, name, spot, edge, along]) => {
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
    return { id, part, local, normal, edge, along, rest, tip }
  })
}
export type Socket = ReturnType<typeof attachments>[number]

// Route the moving end of each wire to the matching app. The outer ends slide
// with the projection along their own edge so the eight links stay readable
// and selectable, even when several sockets line up in a side view. — GPT-6.3 Astra
export function route(socket: Socket, pin: Pin, stem: Pin, height = 632, side = 392, lettering = false) {
  const { rest, edge, along, tip } = socket
  const vertical = edge === 'top' || edge === 'bottom'
  const sign = edge === 'top' || edge === 'left' ? -1 : 1
  const phone = height > 700
  const cx = 400,
    cy = height / 2
  const dx = (pin.x - rest.x) * side,
    dy = (rest.y - pin.y) * side
  const depth = pin.z - rest.z
  const travel = vertical ? dx + (stem.x - tip.x) * side * 0.28 : dy + (tip.y - stem.y) * side * 0.28
  const track = vertical ? 83 : phone ? 42 : 50
  const offset = track * Math.tanh((travel * 0.94 + depth * sign * 94) / track)
  const center = vertical ? cx : cy
  const gap = vertical ? 106 : phone ? 90 : 68
  // A square phone layout has taller labels. Centre the two side links
  // within their available space so both can move up and down.
  const target = vertical ? along + offset : cy + (along - 316) * (phone ? 1.08 : 1) + offset
  const aligned =
    along < (vertical ? 400 : 316) ? Math.min(center - gap, target) : Math.max(center + gap, target)
  const clearance = phone ? 257 : 183
  const stop =
    lettering && edge === 'top'
      ? cx + (along < cx ? -1 : 1) * Math.max(157, Math.abs(aligned - cx))
      : vertical
        ? aligned
        : Math.max(clearance, Math.min(height - clearance, aligned))
  const margin = vertical ? (phone ? 86 : 60) : 100
  const tx = vertical ? stop : cx + sign * (cx - margin)
  const ty = vertical ? cy + sign * (cy - margin) : stop
  const px = cx + pin.x * side,
    py = cy - pin.y * side
  // Taper the last segment when the face is turning away from its app.
  // This prevents a wire from doubling back over its own end. — GPT-6.3 Astra
  const extent = Math.min(1, Math.max(0, 0.9 + (sign * (vertical ? pin.y - stem.y : stem.x - pin.x)) / reach))
  const sx = px + (stem.x - pin.x) * side * extent
  const sy = Math.max(lettering ? cy - side * 0.249 : 0, py - (stem.y - pin.y) * side * extent)
  // Come out of the inside edge of the tile, clear of the caption. — GPT-6.3 Astra
  const top = ty - (phone ? 61 : 47)
  const x = vertical ? tx : tx - sign * (phone ? 36 : 31)
  const y = vertical ? (sign < 0 ? ty + (phone ? 86 : 61) : top) : ty - (phone ? 24 : 16)
  let bend = vertical ? y + (sy - y) * (along < cx ? 0.32 : 0.54) : x + (sx - x) * 0.4
  if (lettering) {
    // Pass underneath the lettering or outside it, even in a reverse view.
    if (edge === 'top') bend = cy - side * 0.25 + (along < cx ? 0 : 10)
    if (!vertical) bend = cx + sign * Math.max(157, sign * (bend - cx))
  }
  const pts = vertical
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
      ]
  const path = pts.map(([a, b], i) => (i ? 'L' : 'M') + a.toFixed(2) + ' ' + b.toFixed(2)).join('')
  return { left: tx / 8 + '%', top: (ty / height) * 100 + '%', path, px, py }
}
