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
    await expect(loc('dialog')).toBeHidden()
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
  await click('#more')
  await click('#all-apps')
  await check('header,main,footer')
  await click('#motion')
  await check('.map-caption')
  await loc('#filter').fill('no_such_app')
  await check('#empty')
  await click('#reset')
  await click('.search-button')
  await check('dialog')
  await loc('#query').fill('Agent Flow')
  await check('#matches')
  await click('#matches [data-id=flow]')
  await check('dialog')
  await click('dialog .row[href="#workflow/overview/2"]')
  await check('dialog')
  await click('.step summary')
  await check('.step')
  await click('.steps a:last-child')
  await check('.page-actions')
  await close()
  for (const s of stories) {
    await page.goto(target + '#video/' + s.id)
    await click('.transcript summary')
    await check('dialog')
    await close()
  }
  await page.setViewportSize({ width: 393, height: 800 })
  await click('#menu')
  await check('header')
  console.log('PASS', count, 'hints')
} finally {
  await browser.close()
}
