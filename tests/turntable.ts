// Verify the deployed mesh through visible controls, including slow or unavailable WebGL. — GPT-6.3 Astra
import { strict as assert } from 'node:assert'
import { createCanvas, loadImage } from '@napi-rs/canvas'
import { expect } from '@playwright/test'
import { preview, target } from './preview.ts'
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
  const artwork = await scene.screenshot()
  await button.focus()
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('ArrowUp')
  await p.mouse.move(0, 0)
  assert.ok(!artwork.equals(await scene.screenshot()), 'rotation must change the WebGL drawing')
  await p.keyboard.press('Home')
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
  await control.tap()
  await expect(control.locator('.future')).toBeVisible()
  await expect(control.locator('.orbit')).toBeVisible()
  await control.tap()
  await expect(control.locator('.future')).toBeHidden()
  await phone.locator('#reset-view').tap()
  await expect(control.locator('.orbit')).toBeHidden()
  console.log('PASS touch rotation, tap, reduced motion and reset')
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
