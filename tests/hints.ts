// npm run test:hints checks each type of control with a pointer in Chrome. — GPT-6.3 Astra
import { expect } from '@playwright/test'
import { preview, target } from './preview.ts'
import { stories } from '../src/stories.ts'
// Exercise visible controls in each distinct state, including the result of searches and disclosures. — GPT-6.3 Astra
const browser = await preview()
try {
  const page = await browser.newPage({ viewport: { width: 1140, height: 765 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(2500)
  const loc = (s: string) => page.locator(s)
  const click = (s: string) => loc(s).click()
  const close = async () => {
    await click('#detail [data-close]')
    await expect(loc('#detail')).toBeHidden()
  }
  let count = 0
  const check = async (scope: string) => {
    const controls = loc(scope).locator('a:visible,button:visible,input:visible,summary:visible')
    for (const c of await controls.all()) {
      const name = await c.evaluate(
        (el) => el.id || el.getAttribute('href') || el.getAttribute('aria-label') || el.textContent?.trim(),
      )
      const tip = await c.getAttribute('data-tip')
      if (!tip) throw Error('No hint for ' + name + ' on ' + page.url())
      await c.evaluate(async (el) => {
        el.scrollIntoView({ block: 'center', behavior: 'instant' })
        await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
      })
      await c.hover({ position: { x: Math.max(3, Math.round((await c.boundingBox())!.width * 0.48)), y: 12 } })
      await expect(loc('#hint'), String(name)).toBeVisible({ timeout: 1000 })
      await expect(loc('#hint'), String(name)).toHaveText(tip, { timeout: 1000 })
      const visible = await loc('#hint').evaluate((el) => {
        const r = el.getBoundingClientRect()
        return r.top >= 0 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1
      })
      expect(visible, 'Hint outside the window for ' + name).toBeTruthy()
      count++
    }
    console.log('Hovered', count, 'controls through', scope, page.url().split('#').at(1) || 'home')
  }
  await page.goto(target, { waitUntil: 'networkidle' })
  // Follow each connection right onto both icons. No blank frame or swapped explanation.
  const hint = loc('#hint')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  // A locator hover may scroll again while a tile grows, moving the wire out from under
  // the pointer. Test a move across the visible map without scrolling it. — GPT-6.3 Astra
  const pointAt = async (target: ReturnType<typeof loc>) => {
    const box = await target.boundingBox()
    if (!box) throw Error('Missing map target ' + target)
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    expect(await target.evaluate((el) => el.matches(':hover')), String(target)).toBe(true)
  }
  await loc('.system').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }))
  const mapY = await page.evaluate(() => scrollY)
  for (const joint of await loc('.joint').all()) {
    const tip = await joint.getAttribute('data-tip')
    const { from, to } = await joint.evaluate((el) => ({
      from: el.getAttribute('data-from'),
      to: el.getAttribute('data-to'),
    }))
    for (const id of [from, to]) {
      await pointAt(joint)
      await expect(hint).toHaveText(tip!)
      const app = loc(`[data-node="${id}"],[data-branch="${id}"]`)
      for (const target of ['.tile', '.node-name']) {
        await pointAt(app.locator(target))
        expect(await page.evaluate(() => scrollY)).toBe(mapY)
        expect(
          await hint.evaluate((el) => [
            el.hasAttribute('hidden'),
            getComputedStyle(el).opacity,
            el.textContent,
          ]),
        ).toEqual([false, '1', tip])
      }
    }
  }
  await page.keyboard.press('Escape')
  await expect(hint).toBeHidden()
  await expect(loc('.satellite.dim')).toHaveCount(0)
  const step = loc('.lead [data-app=flow]').first()
  await step.locator('.tile').hover()
  const example = await step.getAttribute('data-example')
  for (const pressed of ['true', 'false']) {
    await step.locator('.tile').click()
    await expect(step).toHaveAttribute('aria-pressed', pressed)
    await expect(hint).toContainText(example!)
    await expect(hint).toHaveCSS('opacity', '1')
  }
  await page.keyboard.press('Escape')
  await expect(loc('.chain .hit')).toHaveCount(0)
  await step.locator('b').hover()
  await expect(step).toHaveClass(/hit/)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await click('.all-connections')
  await loc('#query').fill('hey mac')
  await expect(page).toHaveURL(target + '#connections/hey')
  await loc('.pair a[href="#app/hey"]').first().click()
  await expect(loc('.handoff[href="#app/lights"]')).toBeVisible()
  await click('#back')
  await expect(loc('#query')).toHaveValue('hey mac')
  await loc('#query').fill('hey mac rewind')
  await expect(loc('.pair [href="#app/media"]')).toHaveCount(1)
  await loc('#query').fill('xxxx_not_real')
  await expect(loc('#connection-count')).toContainText('No connections')
  await close()
  const phone = await browser.newPage({
    viewport: { width: 360, height: 740 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  })
  await phone.goto(target)
  await phone.locator('[data-joint="hey-flow"]').tap()
  await expect(phone.locator('#hint')).toContainText('Stop Agent Flow')
  const touchStep = phone.locator('.lead [data-app=flow]').first()
  await touchStep.tap()
  await expect(touchStep).toHaveAttribute('aria-pressed', 'true')
  await touchStep.tap()
  await expect(touchStep).toHaveAttribute('aria-pressed', 'false')
  await expect(phone.locator('.chain .hit')).toHaveCount(0)
  await expect(phone.locator('#hint')).toBeHidden()
  await phone.close()
  console.log('PASS wire to both endpoints, workflow selection, touch, Escape, integration search and history')
  await click('#more')
  await click('#all-apps')
  // The shared footer owns its links and history dialog. Only the site's own controls use #hint.
  await check('header,main,footer .foot')
  await expect(loc('footer [data-ethan-footer] a[href]').first()).toBeVisible()
  await click('#motion')
  await check('.map-caption')
  await loc('#filter').fill('no_such_app')
  await check('#empty')
  await click('#reset')
  await click('.search-button')
  await check('#detail')
  await loc('#query').fill('daily health')
  await check('#matches')
  await loc('#query').fill('Agent Flow')
  await check('#matches')
  await click('#matches [data-id=flow]')
  await check('#detail')
  await click('#detail .row[href="#workflow/overview/2"]')
  await check('#detail')
  await click('.step summary')
  await check('.step')
  await click('.steps a:last-child')
  await check('.page-actions')
  await close()
  await click('#review-profiles a')
  await check('#detail')
  await close()
  await click('.lead [href="#workflow/recording"]')
  await check('#detail')
  await close()
  for (const s of stories) {
    await page.goto(target + '#video/' + s.id)
    await click('.transcript summary')
    await check('#detail')
    await close()
  }
  await page.setViewportSize({ width: 393, height: 800 })
  await click('#menu')
  await check('header')
  console.log('PASS', count, 'hints')
} finally {
  await browser.close()
}
