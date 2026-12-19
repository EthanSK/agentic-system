// Drag to rotate the sculpture, tap for FUTURE! or use the arrow keys and Home. — GPT-6.3 Astra
export const flatCaption = 'Select an app or tap for FUTURE!'
const flatTip = 'Tap for FUTURE!'
type Stage = Awaited<ReturnType<typeof import('./orbit.ts').mount>>
export function rotation(button: HTMLButtonElement, reset: HTMLButtonElement, caption: HTMLElement) {
  const defaultTip = button.dataset.tip!
  const canvas = button.querySelector<HTMLCanvasElement>('.orbit')!
  const system = button.closest<HTMLElement>('.system')!
  // Use the precomputed paths until the first drag, including on a phone
  // where the map is square. Loading Three.js remains optional. — GPT-6.3 Astra
  const links = Array.from(system.querySelectorAll<HTMLElement>('[data-node]'), (link) => {
    const wire = system.querySelector<SVGGElement>('[data-key="' + link.dataset.node + '"]')!.ownerSVGElement!
    const paths = wire.querySelectorAll('path')
    const original = paths[0].getAttribute('d')!
    const style = link.getAttribute('style')!
    return { link, wire, paths, original, style }
  })
  function restoreMap() {
    const compact = system.clientHeight === system.clientWidth
    for (const { link, wire, paths, original, style } of links) {
      link.setAttribute('style', style)
      if (compact) link.style.setProperty('--y', 'var(--compact)')
      wire.classList.remove('near')
      wire.setAttribute('viewBox', compact ? '0 0 800 800' : '0 0 800 632')
      wire.querySelector('rect')!.removeAttribute('transform')
      for (const path of paths) path.setAttribute('d', compact ? wire.dataset.compact! : original)
    }
  }
  let view: Stage | undefined,
    loading = false,
    unavailable = false,
    moved = false,
    yaw = 0,
    pitch = 0,
    pose = 0,
    request = 0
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
    moved = false
    if (unavailable) return
    void warm()
    start = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch, scale: Math.PI / button.clientWidth }
    button.setPointerCapture(e.pointerId)
  })
  button.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return
    const dx = e.clientX - start.x,
      dy = e.clientY - start.y
    if (!moved && dx * dx + dy * dy < 25) return
    moved = true
    button.classList.add('dragging')
    turn(start.yaw + dx * start.scale, start.pitch + dy * start.scale)
  })
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'] as const)
    button.addEventListener(event, (e) => {
      if (start?.id === e.pointerId) finishDrag()
    })
  // Pointer capture sends a click even when a drag ends outside the original button. — GPT-6.3 Astra
  button.addEventListener(
    'click',
    (e) => {
      if (moved && e.detail !== 0) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
      moved = false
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
    setPose(index: number) {
      pose = index
      if (view && (yaw || pitch)) {
        cancelAnimationFrame(request)
        draw()
      }
    },
    get dragging() {
      return !!start && moved
    },
    get tip() {
      return unavailable ? flatTip : defaultTip
    },
  }
}
