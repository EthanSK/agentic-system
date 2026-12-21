// The camera and colours come from Blender. Only the visitor's rotation is added here. — GPT-6.3 Astra
import {
  Box3,
  BufferGeometry,
  Group,
  InterleavedBuffer,
  InterleavedBufferAttribute,
  Mesh,
  MeshBasicMaterial,
  OrthographicCamera,
  Raycaster,
  Scene,
  Vector3,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
} from 'three'
import model from '../studio/sculpture.json' with { type: 'json' }
import layout from './crunch.json' with { type: 'json' }

import { attachments, route, reach } from './wiring.ts'
import type { Place } from './wiring.ts'
import { arrange, place } from './map.ts'
// A wire follows the same transformed surface as the visible paint. The last
// short segment points out of the face, including when seen edge-on. — GPT-6.3 Astra
function connect(system: HTMLElement, parts: Mesh[], camera: OrthographicCamera) {
  const pins = attachments(model).map((socket) => {
    const { id, part, normal, local } = socket
    const link = system.querySelector<HTMLElement>('[data-node="' + id + '"]')!
    const arc = system.querySelector<SVGGElement>('[data-key="' + id + '"]')!
    const layer = arc.ownerSVGElement!
    const paths = arc.querySelectorAll('path')
    const dot = arc.querySelector('rect')!
    const point = new Vector3(...local),
      axis = new Vector3(...normal)
    const mesh = parts[part]
    return { socket, mesh, point, axis, link, layer, paths, dot }
  })
  const ray = new Raycaster(),
    at = new Vector3(),
    tip = new Vector3(),
    direction = new Vector3()
  const size = () => {
    const r = system.getBoundingClientRect(),
      s = system.querySelector('.power')!.getBoundingClientRect()
    return { height: (800 * r.height) / r.width, side: (800 * s.width) / r.width }
  }
  return function update(lettering: boolean) {
    const { height, side } = size()
    const places: Record<string, Place> = {}
    for (const { socket, mesh, point, axis, link, layer, paths, dot } of pins) {
      at.copy(point).applyMatrix4(mesh.matrixWorld)
      direction.copy(axis).transformDirection(mesh.matrixWorld)
      tip.copy(at).addScaledVector(direction, reach)
      // Only put a terminal on top of the paint when the camera can see that face.
      let visible = false
      if (direction.z > 0.025) {
        ray.ray.origin.set(at.x, at.y, camera.position.z)
        ray.ray.direction.set(0, 0, -1)
        ray.far = camera.position.z - at.z - 0.0001
        visible = ray.intersectObjects(parts, false).length === 0
      }
      const depth = at.z
      at.project(camera).multiplyScalar(0.5)
      tip.project(camera).multiplyScalar(0.5)
      // Orthographic depth in world units is also used for the label parallax.
      at.z = depth
      const { x, y, path, px, py } = route(socket, at, tip, height, side, lettering)
      places[socket.id] = { x, y }
      place(link, { x, y }, height)
      layer.setAttribute('viewBox', '0 0 800 ' + height)
      layer.classList.toggle('near', visible)
      for (const p of paths) p.setAttribute('d', path)
      dot.setAttribute('transform', 'translate(' + px + ' ' + py + ')')
    }
    arrange(system, places, height)
  }
}

export async function mount(canvas: HTMLCanvasElement, paint: string) {
  const map = await new TextureLoader().loadAsync(paint)
  map.colorSpace = SRGBColorSpace
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true })
  if (!gl) throw Error('No WebGL')
  const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true, antialias: true })
  map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8)
  const material = new MeshBasicMaterial({ map })
  const scene = new Scene(),
    camera = new OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10)
  camera.position.z = 3
  const turn = new Group(),
    body = new Group()
  scene.add(turn)
  turn.add(body)
  const parts = model.parts.map(({ name, points, indices }) => {
    const buffer = new InterleavedBuffer(new Float32Array(points), 5)
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new InterleavedBufferAttribute(buffer, 3, 0))
    geometry.setAttribute('uv', new InterleavedBufferAttribute(buffer, 2, 3))
    geometry.setIndex(indices)
    const mesh = new Mesh(geometry, material)
    mesh.name = name
    mesh.matrixAutoUpdate = false
    body.add(mesh)
    return mesh
  })
  const wires = connect(canvas.closest<HTMLElement>('.system')!, parts, camera)
  const box = new Box3()
  let side = 0,
    frame = -1
  // Use the full display density first. An isolated dropped frame while loading isn't a signal to reduce detail. — GPT-6.3 Astra
  const qualityKey = 'agentic-system:sculpture:' + canvas.closest('button')!.dataset.renderer
  let level = 0
  try {
    level = Number(localStorage.getItem(qualityKey) === 'balanced')
  } catch {}
  let lag = 0,
    fast = 0,
    previous = 0
  // Sample consecutive frames while rotating. Sparse pointer events and the fixed
  // frame count of a crunch say nothing about the GPU budget. — GPT-6.3 Astra
  let probe = 0
  function sample(time: number) {
    probe = 0
    if (!canvas.parentElement!.classList.contains('dragging')) {
      previous = lag = fast = 0
      return
    }
    if (!previous) previous = time
    const elapsed = time - previous
    previous = time
    probe = requestAnimationFrame(sample)
    if (document.hidden || elapsed > 100 || elapsed <= 0) {
      lag = fast = 0
    } else if (elapsed > 32) {
      lag++
      fast = 0
    } else if (elapsed < 21) {
      fast++
      lag = 0
    } else {
      fast = lag = 0
    }
    if ((!level && lag >= 24) || (level && fast >= 90)) {
      level = 1 - level
      fast = lag = 0
      try {
        localStorage.setItem(qualityKey, level ? 'balanced' : 'full')
      } catch {}
    }
  }
  function resolution() {
    if (!probe && canvas.parentElement!.classList.contains('dragging')) probe = requestAnimationFrame(sample)
    const size = Math.min(
      1536,
      Math.round(canvas.parentElement!.clientWidth * Math.max(1, devicePixelRatio) * (level ? 0.85 : 1.35)),
    )
    if (size && size !== side) {
      side = size
      renderer.setSize(side, side, false)
    }
  }
  function draw(index: number, yaw: number, pitch: number) {
    resolution()
    if (index !== frame) {
      frame = index
      const transforms = model.poses[index]
      parts.forEach((part, i) => {
        part.matrix.fromArray(transforms[i])
        part.matrixWorldNeedsUpdate = true
      })
    }
    // Orbit around the centre of the bent model, leaving room above it for the lettering.
    // Fit the projected corners even when a diagonal is wider than the front face. — GPT-6.3 Astra
    const clearance = Math.min(1, index / layout.tipFrame)
    const pivotY = -0.14 * clearance
    body.position.y = -pivotY
    turn.position.set(0, pivotY, 0)
    turn.rotation.set(pitch, yaw, 0, 'XYZ')
    turn.scale.setScalar(1)
    // Mesh matrices are baked, so propagate the new parent rotation before measuring.
    // Otherwise the fit can be one drag event behind, cutting off the corners. — GPT-6.3 Astra
    turn.updateMatrixWorld(true)
    box.setFromObject(turn)
    const width = Math.max(Math.abs(box.min.x), Math.abs(box.max.x))
    const height = Math.max(pivotY - box.min.y, box.max.y - pivotY)
    const fit = Math.min(1, 0.477 / width, (0.477 + pivotY) / height)
    turn.scale.setScalar(fit)
    renderer.render(scene, camera)
    wires(index >= layout.tipFrame)
  }
  return {
    draw,
    dispose() {
      cancelAnimationFrame(probe)
      for (const part of parts) part.geometry.dispose()
      map.dispose()
      material.dispose()
      renderer.dispose()
    },
  }
}
