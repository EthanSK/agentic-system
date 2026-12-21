// Verify the deployed mesh through visible controls, including slow or unavailable WebGL. — GPT-6.3 Astra
import { strict as assert } from 'node:assert'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { expect, type Page } from '@playwright/test'
import { Euler, Vector3 } from 'three'
import model from '../studio/sculpture.json' with { type: 'json' }
import { attachments } from '../src/wiring.ts'
import { preview, target } from './preview.ts'
// Measure the end of each actual SVG line in screen pixels, independently of
// the label layout. A different camera fit may scale the whole projection,
// but no point may drift off its part. — GPT-6.3 Astra
async function mapState(page: Page) {
  return page.locator('.system').evaluate((map) => {
    const canvas = map.querySelector('.power')!.getBoundingClientRect()
    const cards = [...map.querySelectorAll<HTMLElement>('[data-node]')]
    return cards.map((link) => {
      const box = link.getBoundingClientRect()
      const arc = map.querySelector<SVGGElement>('[data-key="' + link.dataset.node + '"]')!
      const [path, pulse] = arc.querySelectorAll('path')
      const endpoint = path.getPointAtLength(path.getTotalLength()).matrixTransform(path.getScreenCTM()!)
      const coord = arc.querySelector('rect')!.getScreenCTM()!
      return {
        id: link.dataset.node,
        x: box.x,
        y: box.y,
        w: box.width,
        h: box.height,
        d: path.getAttribute('d'),
        pulse: pulse.getAttribute('d'),
        u: (endpoint.x - canvas.x) / canvas.width - 0.5,
        v: 0.5 - (endpoint.y - canvas.y) / canvas.height,
        error: Math.hypot(endpoint.x - coord.e, endpoint.y - coord.f),
        near: arc.ownerSVGElement!.classList.contains('near'),
      }
    })
  })
}
type Positions = Awaited<ReturnType<typeof mapState>>
function checkMap(before: Positions, after: Positions) {
  assert.equal(after.length, 8)
  assert.ok(after.some((a) => a.near) && after.some((a) => !a.near))
  assert.ok(after.filter((a, i) => Math.hypot(a.x - before[i].x, a.y - before[i].y) > 1).length >= 3)
  for (const [i, a] of after.entries()) {
    assert.notEqual(a.d, before[i].d, a.id + ' wire did not move')
    assert.equal(a.d, a.pulse)
    if (a.near) assert.ok(a.error < 0.1, a.id + ' terminal off the line by ' + a.error + ' pixels')
    for (const b of after.slice(i + 1))
      assert.ok(
        a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y,
        a.id + ' overlaps ' + b.id,
      )
  }
}
function checkProjection(items: Positions, yaw: number, pitch: number) {
  const rotation = new Euler(pitch, yaw, 0, 'XYZ')
  const projected = attachments(model).map(({ id, rest }) => {
    const { x, y } = new Vector3(rest.x, rest.y, rest.z).applyEuler(rotation)
    const { u, v } = items.find((a) => a.id === id)!
    return { id, x, y, u, v }
  })
  const scale =
    projected.reduce((total, p) => total + p.x * p.u + p.y * p.v, 0) /
    projected.reduce((total, p) => total + p.x * p.x + p.y * p.y, 0)
  assert.ok(scale > 0.55 && scale < 1.001)
  for (const { id, x, y, u, v } of projected)
    assert.ok(Math.hypot(x * scale - u, y * scale - v) < 0.0005, id + ' detached from model')
}

const browser = await preview()
try {
  const p = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'no-preference' })
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  const button = p.locator('.power'),
    reset = p.locator('#reset-view'),
    scene = button.locator('.orbit')
  let release!: () => void
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
  let requested = false
  await p.route('**/orbit.js*', async (r) => {
    requested = true
    await hold
    await r.continue()
  })
  await p.goto(target, { waitUntil: 'networkidle' })
  await expect(p.locator('.cameo img')).toBeVisible()
  await expect(p.locator('.cameo figcaption')).toHaveText('FUTURE!')
  await expect(p.locator('h1')).toBeVisible()
  assert.equal(requested, false)
  const cameo = await p.locator('.cameo img').evaluate(async (element) => {
    const img = element as HTMLImageElement
    await img.decode()
    const css = getComputedStyle(img)
    return {
      png: new URL(img.currentSrc).pathname.endsWith('/squidward.png'),
      border: css.borderTopWidth,
      background: css.backgroundColor,
      srcWidth: img.naturalWidth,
      expected: Number(img.getAttribute('width')),
    }
  })
  assert.ok(cameo.png && cameo.srcWidth > 0 && cameo.srcWidth === cameo.expected)
  assert.equal(cameo.border, '0px')
  assert.equal(cameo.background, 'rgba(0, 0, 0, 0)')
  const home = await mapState(p)
  const rect = (await button.boundingBox())!
  const x = rect.x + rect.width / 2,
    y = rect.y + rect.height / 2
  const drag = async (dx: number, dy: number) => {
    await p.mouse.move(x, y)
    await p.mouse.down()
    await p.mouse.move(x + dx * rect.width, y + dy * rect.height, { steps: 8 })
  }
  await drag(0.24, 0.18)
  await p.mouse.up()
  await expect(button).toHaveClass(/turning/)
  assert.ok(requested)
  await expect(p.locator('.power img')).toBeVisible()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await p.locator('[data-node=flow]').click()
  await expect(p.locator('#detail')).toBeVisible()
  await p.keyboard.press('Escape')
  await expect(p.locator('#detail')).toBeHidden()
  release()
  await expect(scene).toBeVisible({ timeout: 9000 })
  await expect(reset).toBeEnabled()
  const angled = await mapState(p)
  checkMap(home, angled)
  const artwork = await scene.screenshot()
  const jointError = () =>
    p.locator('[data-joint]').evaluateAll((joints) =>
      joints.map((el) => {
        const box = el.getBoundingClientRect()
        const line = document.querySelector<SVGPathElement>(
          '[data-bond="' + el.getAttribute('data-joint') + '"] path',
        )!
        const m = line.getScreenCTM()!
        let nearest = Infinity
        for (let i = 0; i <= 100; ++i) {
          const pt = line.getPointAtLength((i * line.getTotalLength()) / 100).matrixTransform(m)
          nearest = Math.min(nearest, Math.hypot(pt.x - box.x - box.width / 2, pt.y - box.y - box.height / 2))
        }
        return nearest
      }),
    )
  assert.ok(
    (await jointError()).every((error) => error < 4),
    'A handoff lost its line while rotating',
  )
  await button.focus()
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowUp')
  await p.mouse.move(0, 0)
  assert.ok(!artwork.equals(await scene.screenshot()), 'rotation must change the WebGL drawing')
  await p.keyboard.press('Home')
  assert.deepEqual(await mapState(p), home)
  // Measure mid-drag as well as the final view after release.
  await drag(97 / rect.width, -44 / rect.height)
  await expect(scene).toBeVisible()
  await p.evaluate(() => new Promise(requestAnimationFrame))
  const unit = Math.PI / (await button.evaluate((el) => el.clientWidth))
  checkProjection(await mapState(p), 97 * unit, -44 * unit)
  await p.mouse.up()
  await p.keyboard.press('Home')
  await p.keyboard.press('ArrowDown')
  for (let i = 0; i < 8; i++) await p.keyboard.press('ArrowRight')
  await expect(scene).toBeVisible()
  await p.evaluate(() => new Promise(requestAnimationFrame))
  const reverse = await mapState(p)
  checkMap(home, reverse)
  checkProjection(reverse, Math.PI, Math.PI / 8)
  await p.setViewportSize({ width: 390, height: 960 })
  await expect.poll(async () => p.locator('.wires').first().getAttribute('viewBox')).toBe('0 0 800 800')
  checkProjection(await mapState(p), Math.PI, Math.PI / 8)
  assert.ok(
    (await jointError()).every((error) => error < 4),
    'A handoff lost its line on mobile',
  )
  await p.setViewportSize({ width: 1280, height: 800 })
  await p.keyboard.press('Home')
  await expect(scene).toBeHidden()
  await p.evaluate(() => window.scrollTo(0, 0))
  console.log(
    'PASS all eight surface attachments, path ends, moving app targets, reverse view and phone resize',
  )
  await drag(0.17, -0.07)
  await p.mouse.up()
  await expect(scene).toBeVisible()
  await button.dblclick()
  await expect(scene).toBeHidden()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  await expect.poll(() => mapState(p)).toEqual(home)
  // The largest diagonal must fit on the first frame after a sharp change of direction.
  await drag(0.34, 0.4)
  await p.mouse.up()
  await expect(scene).toBeVisible()
  await p.mouse.move(1, 1)
  const shot = await loadImage(
    await scene.screenshot({ style: '.wires {visibility:hidden} .power {outline:none!important}' }),
  )
  const g = createCanvas(shot.width, shot.height).getContext('2d')
  g.drawImage(shot, 0, 0)
  const pixels = g.getImageData(0, 0, shot.width, shot.height).data
  for (let y = 0; y < shot.height; y++)
    for (let x = 0; x < shot.width; x++) {
      if (Math.min(x, y, shot.width - 1 - x, shot.height - 1 - y) < 2)
        assert.ok(pixels[(y * shot.width + x) * 4] > 240, '3D artwork clipped at ' + x + ',' + y)
    }
  await p.keyboard.press('Home')
  await expect(scene).toBeHidden()
  await expect(reset).toBeDisabled()
  await button.click()
  await expect(p.locator('.future')).toBeVisible()
  await drag(-0.23, 0.08)
  await expect(scene).toBeVisible()
  const paused = await p.locator('.future').evaluate((e) => (e as HTMLElement).style.transform)
  await p.mouse.move(x + rect.width * 0.58, y + rect.height * 0.49, { steps: 24 })
  assert.equal(await p.locator('.future').evaluate((e) => (e as HTMLElement).style.transform), paused)
  await p.mouse.up()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
  await expect(button).toHaveAttribute('aria-pressed', 'false', { timeout: 6100 })
  await expect(scene).toBeVisible()
  await reset.hover()
  await expect(p.locator('#hint')).toHaveText('Reset the view (Home)')
  await reset.click()
  await expect(scene).toBeHidden()
  await expect(button).toBeFocused()
  await expect(button).toHaveAttribute('aria-pressed', 'false')
  assert.deepEqual([...errors], [])
  console.log(
    'PASS slow load, navigation, delayed gesture, pointer capture, arrow keys, Home, mid-crunch drag, release and reset',
  )
  await p.close()

  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  phone.on('pageerror', (e) => errors.push(e.message))
  await phone.goto(target, { waitUntil: 'networkidle' })
  const control = phone.locator('.power')
  // Keep the reset control in view before measuring. Otherwise the test browser scrolls to tap it.
  await phone.locator('.map-caption').evaluate((el) => el.scrollIntoView({ block: 'end', behavior: 'instant' }))
  await expect(phone.locator('.hub')).toHaveAccessibleName('Codex Computer Use Voice Mode Ultrafast')
  const mobileHome = await mapState(phone)
  const r = (await control.boundingBox())!
  const client = await phone.context().newCDPSession(phone)
  const touch = (type: 'touchStart' | 'touchMove' | 'touchEnd', u = 0, v = 0) =>
    client.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: type === 'touchEnd' ? [] : [{ x: r.x + u * r.width, y: r.y + v * r.height }],
    })
  await touch('touchStart', 0.3, 0.5)
  await touch('touchMove', 0.46, 0.4)
  await touch('touchMove', 0.83, 0.26)
  await touch('touchEnd')
  await expect(control.locator('.orbit')).toBeVisible()
  await expect(control).toHaveAttribute('aria-pressed', 'false')
  const mobileAngled = await mapState(phone)
  checkMap(mobileHome, mobileAngled)
  await control.tap()
  await expect(control.locator('.future')).toBeVisible()
  await expect(control.locator('.orbit')).toBeVisible()
  checkMap(mobileAngled, await mapState(phone))
  await control.tap()
  await expect(control.locator('.future')).toBeHidden()
  await phone.locator('#reset-view').tap()
  await expect(control.locator('.orbit')).toBeHidden()
  assert.deepEqual(await mapState(phone), mobileHome)
  await touch('touchStart', 0.3, 0.5)
  await touch('touchMove', 0.7, 0.55)
  await touch('touchEnd')
  await expect(control.locator('.orbit')).toBeVisible()
  await control.tap()
  await control.tap()
  await expect(control.locator('.orbit')).toBeHidden()
  await expect(control).toHaveAttribute('aria-pressed', 'false')
  await touch('touchStart', 0.5, 0.5)
  await expect(control.locator('.future')).toBeVisible({ timeout: 1800 })
  await touch('touchEnd')
  await expect(control).toHaveAttribute('aria-pressed', 'true')
  await phone.keyboard.press('Escape')
  await expect(control).toHaveAttribute('aria-pressed', 'false')
  console.log('PASS touch rotation, hold, tap, reduced motion and double-tap reset')
  await phone.route('**/media/paint.webp*', (route) => route.abort())
  await phone.reload({ waitUntil: 'networkidle' })
  await control.tap()
  await expect(control).toHaveClass(/flat/)
  await expect(control.locator('.frames')).toBeVisible()
  await expect(control.locator('.future')).toBeVisible()
  await control.tap()
  await phone.locator('[data-node=flow]').tap()
  await expect(phone.locator('#detail')).toBeVisible()
  assert.deepEqual(errors, [])
  console.log('PASS unavailable texture preserves original animation and links')
} finally {
  await browser.close()
}
