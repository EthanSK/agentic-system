// Drag to rotate the sculpture, tap or hold for FUTURE! or use the arrow keys and Home. — GPT-6.3 Astra
import { arrange, place } from './map.ts'
import type { Place } from './wiring.ts'
const flatCaption = 'Choose a square to see how two apps connect. Tap the blocks for FUTURE!'
const flatTip = 'Tap for FUTURE!'
// Long enough to tell a hold from a slow click. — Claude Opus 5.6
const holdMs = 420
type Stage = Awaited<ReturnType<typeof import('./orbit.ts').mount>>
export function rotation(
  button: HTMLButtonElement,
  reset: HTMLButtonElement,
  caption: HTMLElement,
  onHold: () => void,
) {
  const defaultTip = button.dataset.tip!
  const canvas = button.querySelector<HTMLCanvasElement>('.orbit')!
  const system = button.closest<HTMLElement>('.system')!
  const spot = (value: string): Place => {
    const [x, y] = value.split(' ').map(Number)
    return { x, y }
  }
  // Use the precomputed paths until the first drag, including on a phone
  // where the map is square. Loading Three.js remains optional. — GPT-6.3 Astra
  const links = Array.from(system.querySelectorAll<HTMLElement>('[data-node]'), (link) => {
    const id = link.dataset.node!
    const wire = system.querySelector<SVGGElement>('[data-key="' + id + '"]')!.ownerSVGElement!
    const paths = wire.querySelectorAll('path')
    const original = paths[0].getAttribute('d')!
    return {
      id,
      link,
      wire,
      paths,
      original,
      wide: spot(link.dataset.wide!),
      square: spot(link.dataset.compact!),
    }
  })
  function restoreMap() {
    const compact = system.clientHeight === system.clientWidth
    const height = compact ? 800 : 632
    const places: Record<string, Place> = {}
    for (const { id, link, wire, paths, original, wide, square } of links) {
      places[id] = compact ? square : wide
      place(link, places[id], height)
      wire.classList.remove('near')
      wire.setAttribute('viewBox', '0 0 800 ' + height)
      wire.querySelector('rect')!.removeAttribute('transform')
      for (const path of paths) path.setAttribute('d', compact ? wire.dataset.compact! : original)
    }
    arrange(system, places, height)
  }
  let view: Stage | undefined,
    loading = false,
    unavailable = false,
    moved = false,
    held = false,
    yaw = 0,
    pitch = 0,
    pose = 0,
    request = 0,
    holding = 0
  let start: { id: number; x: number; y: number; yaw: number; pitch: number; scale: number } | undefined
  function draw() {
    request = 0
    if (!view || (!yaw && !pitch)) return
    view.draw(pose, yaw, pitch)
    button.classList.add('turned')
    button.classList.remove('turning')
  }
  const schedule = () => {
    if (!request && view) request = requestAnimationFrame(draw)
  }
  function finishDrag() {
    clearTimeout(holding)
    if (start && button.hasPointerCapture(start.id)) button.releasePointerCapture(start.id)
    start = undefined
    button.classList.remove('dragging')
  }
  function home(release = true) {
    if (release) finishDrag()
    yaw = pitch = 0
    button.classList.remove('turned', 'turning')
    restoreMap()
    reset.disabled = true
    cancelAnimationFrame(request)
    request = 0
  }
  reset.onclick = () => {
    home()
    button.focus({ preventScroll: true })
  }
  function fallback() {
    home()
    view?.dispose()
    view = undefined
    unavailable = true
    button.classList.add('flat')
    button.setAttribute('aria-description', flatTip)
    button.dataset.tip = flatTip
    caption.textContent = flatCaption
  }
  canvas.addEventListener('webglcontextlost', fallback)
  async function warm() {
    if (view || loading || unavailable) return
    loading = true
    try {
      const module: typeof import('./orbit.ts') = await import(button.dataset.renderer!)
      view = await module.mount(canvas, button.dataset.paint!)
      if (yaw || pitch) draw()
    } catch {
      fallback()
    } finally {
      loading = false
    }
  }
  function turn(x: number, y: number) {
    if (unavailable) return
    if (!x && !y) {
      home(false)
      return
    }
    yaw = x
    pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, y))
    reset.disabled = false
    if (!view) button.classList.add('turning')
    void warm()
    schedule()
  }
  // Fetch on intent, allowing ordinary navigation and scrolling even on a slow connection. — GPT-6.3 Astra
  button.addEventListener('pointerenter', warm)
  button.addEventListener('focus', warm)
  button.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary || e.button !== 0) return
    moved = held = false
    if (unavailable) return
    void warm()
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch, scale: Math.PI / button.clientWidth }
    button.setPointerCapture(e.pointerId)
    clearTimeout(holding)
    holding = window.setTimeout(() => {
      if (!start || moved) return
      held = true
      onHold()
    }, holdMs)
  })
  button.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    if (!moved && dx * dx + dy * dy < 25) return
    moved = true
    clearTimeout(holding)
    button.classList.add('dragging')
    turn(start.yaw + dx * start.scale, start.pitch + dy * start.scale)
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    button.addEventListener(event, (e) => {
      if (start?.id === e.pointerId) finishDrag()
    })
  // Holding a finger down opens FUTURE!, so keep the browser’s own long-press menu out of the way.
  button.addEventListener('contextmenu', (e) => {
    if (start || held) e.preventDefault()
  })
  // Pointer capture sends a click even when a drag ends outside the original button.
  // A hold has already done its job by the time the pointer is released. — GPT-6.3 Astra
  button.addEventListener(
    'click',
    (e) => {
      if ((moved || held) && e.detail !== 0) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      moved = held = false
    },
    true,
  )
  button.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey || unavailable) return
    if (e.key === 'Home') {
      e.preventDefault()
      home()
      return
    }
    const dx = Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
    const dy = Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
    if (!dx && !dy) return
    e.preventDefault()
    turn(yaw + (dx * Math.PI) / 8, pitch + (dy * Math.PI) / 8)
  })
  window.addEventListener('blur', finishDrag)
  new ResizeObserver(() => {
    if (view && (yaw || pitch)) schedule()
    else restoreMap()
  }).observe(system)
  return {
    home,
    setPose(index: number) {
      pose = index
      if (view && (yaw || pitch)) {
        cancelAnimationFrame(request)
        draw()
      }
    },
    get turned() {
      return !!(yaw || pitch)
    },
    get dragging() {
      return !!start && moved
    },
    get holding() {
      return !!start && held
    },
    get tip() {
      return unavailable ? flatTip : defaultTip
    },
  }
}
