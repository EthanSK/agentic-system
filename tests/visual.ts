// npm run test:visual captures the public layout at design breakpoints and runs axe on the panels. — GPT-6.3 Astra
import { strict as assert } from 'node:assert'
import { preview, target } from './preview.ts'
import { AxeBuilder } from '@axe-core/playwright'
import { site } from '../src/library.ts'
import { displaySource } from '../studio/typeface.ts'
import { mkdirSync } from 'node:fs'
const browser = await preview()
const out = process.env.CAPTURE_DIR ?? '.tmp'
mkdirSync(out, { recursive: true })
try {
  const context = await browser.newContext({ viewport: null })
  const page = await context.newPage()
  page.on('pageerror', (err) => console.log(err))
  console.log('Ready', page.url(), browser.version())
  await page.goto(target, { waitUntil: 'networkidle' })
  console.log(page.url(), await page.title(), await page.viewportSize())
  const capture = async (name: string, fullPage = true) => {
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all([...document.querySelectorAll<HTMLImageElement>('main img')].map((img) => img.decode()))
    })
    await page.screenshot({ path: out + '/' + name + '.png', fullPage, animations: 'disabled', scale: 'css' })
  }
  let errors = 0
  const audit = async () => {
    const issues = (await new AxeBuilder({ page }).analyze()).violations
    errors += issues.length
    console.log(
      page.url(),
      JSON.stringify(issues.map((i) => [i.id, i.nodes.length, i.nodes[0].target, i.nodes[0].failureSummary])),
    )
  }
  // Keep the whole clickable area of each map card clear, including at the layout breakpoints. — GPT-6.3 Astra
  const checkMap = async () => {
    await page.mouse.move(1, 1)
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        document
          .getAnimations()
          .filter((a) => a instanceof CSSTransition)
          .map((a) => a.finished.catch(() => {})),
      )
    })
    const issues = await page.locator('.satellite').evaluateAll((links) => {
      const errors: string[] = []
      const boxes = links.map((link) => link.getBoundingClientRect())
      for (const [i, link] of links.entries()) {
        const rect = boxes[i],
          label = link.querySelector('.node-name')!.getBoundingClientRect()
        if (
          rect.left < 0 ||
          rect.right > window.innerWidth ||
          label.left < rect.left ||
          label.right > rect.right ||
          label.bottom > rect.bottom
        )
          errors.push(link.textContent + ' outside its bounds')
        for (let j = i + 1; j < boxes.length; j++) {
          const other = boxes[j]
          if (
            rect.left < other.right &&
            rect.right > other.left &&
            rect.top < other.bottom &&
            rect.bottom > other.top
          )
            errors.push(link.textContent + ' overlaps ' + links[j].textContent)
        }
      }
      return errors
    })
    assert.deepEqual(
      issues,
      [],
      'App map at ' + (await page.evaluate(() => window.innerWidth)) + 'px: ' + issues.join(', '),
    )
  }
  assert.equal(await page.title(), site.name + ' — ' + site.author)
  const faces = await page.evaluate(async () => {
    await document.fonts.ready
    return Array.from(document.fonts)
      .filter((f) => f.status === 'loaded')
      .map((f) => f.family)
  })
  for (const name of ['Agentic Microgramma', 'Michroma']) assert(faces.includes(name), name + ' did not load')
  await checkMap()
  await capture('laptop', false)
  await audit()
  for (const [width, height] of [
    [1280, 800],
    [1440, 888],
    [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await checkMap()
    const bottom = await page.locator('.map-caption').evaluate((el) => el.getBoundingClientRect().bottom)
    assert(bottom <= height, 'Map controls below the first screen at ' + width + '×' + height)
  }
  await page.locator('.chain [data-app="codex"]').first().click()
  await page.locator('#trace').waitFor()
  await audit()
  await page.keyboard.press('Escape')
  await page.locator('#trace').waitFor({ state: 'hidden' })
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  for (const [width, height] of [
    [1440, 940],
    [393, 852],
    [320, 640],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height })
    // Clear keyboard focus restored by the previous dialog before the next screenshot. — GPT-6.3 Astra
    await page.evaluate(() => {
      if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
    })
    await checkMap()
    await capture('site' + width)
    if (width === 393 || width === 1440) {
      await page.locator('.all-connections').click()
      await page.locator('#query').fill('Hey Mac')
      await capture('connections' + width, false)
      await audit()
      await page.locator('#query').fill('Soundpost')
      await capture('soundpost-connections' + width, false)
      await audit()
      await page.locator('#matches [href="#app/soundpost"]').first().click()
      await page.locator('#detail .app-card').evaluate((el) => (el as HTMLImageElement).decode())
      await capture('soundpost' + width, false)
      await audit()
      await page.keyboard.press('Escape')
      await page.locator('#detail').waitFor({ state: 'hidden' })
      await page.locator('[data-node=flow]').click()
      await capture('app' + width, false)
      await audit()
      await page.locator('#detail .row').first().click()
      await capture('step' + width, false)
      await audit()
      await page.keyboard.press('Escape')
      await page.locator('#detail').waitFor({ state: 'hidden' })
      await page.locator('#review-profiles a').click()
      await page.locator('#detail [data-profile=vibe]').click()
      await capture('wand-review' + width, false)
      await audit()
      await page.keyboard.press('Escape')
      await page.locator('#detail').waitFor({ state: 'hidden' })
      await page.locator('.lead [href="#workflow/recording"]').click()
      await page.locator('.steps [href="#workflow/recording/4"]').click()
      await page.locator('.step summary').click()
      await capture('recording' + width, false)
      await audit()
      await page.keyboard.press('Escape')
      await page.locator('#detail').waitFor({ state: 'hidden' })
      await page.keyboard.press('/')
      await capture('search' + width, false)
      await audit()
      await page.keyboard.press('Escape')
      await page.locator('#detail').waitFor({ state: 'hidden' })
    }
  }
  for (const width of [360, 375, 560, 561, 765, 766, 920, 921, 1060, 1061, 1220, 1221, 1920]) {
    await page.setViewportSize({ width, height: 820 })
    await checkMap()
  }
  await page.setViewportSize({ width: 1100, height: 938 })
  await page.goto(target + '#video/overview')
  await page.locator('video').waitFor()
  await capture('player', false)
  await audit()
  // Keep labels and the title legible if the shared display face fails to load. — GPT-6.3 Astra
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route(displaySource, (route) => route.abort())
  await page.goto('about:blank')
  await page.goto(target, { waitUntil: 'networkidle' })
  await page.locator('.system.paused').waitFor({ timeout: 3000 })
  await page.evaluate(() => document.fonts.ready)
  const failed = await page.evaluate(() =>
    Array.from(document.fonts)
      .filter((f) => f.status === 'error')
      .map((f) => f.family),
  )
  assert.deepEqual(failed, ['Agentic Microgramma'])
  for (const width of [1440, 921, 568, 393, 320]) {
    await page.setViewportSize({ width, height: 870 })
    await checkMap()
    assert(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.querySelector('h1 b')!.getBoundingClientRect().right <=
            document.querySelector('.copy')!.getBoundingClientRect().right + 3,
      ),
      'Fallback layout at ' + width + 'px',
    )
  }
  await capture('fallback', false)
  await page.locator('.power').click()
  await page.locator('.future').waitFor()
  await page.mouse.move(1, 1)
  await capture('future320', false)
  await audit()
  await page.keyboard.press('Escape')
  await page.route('**/media/crunch.webp*', (route) => route.abort())
  await page.reload({ waitUntil: 'networkidle' })
  await page.locator('.power').click({ delay: 240, timeout: 4000 })
  await page.locator('.power.fallback .future').waitFor({ timeout: 3000 })
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('.power').getAttribute('aria-pressed'), 'false')
  console.log('PASS primary typefaces, unavailable-font fallback, reduced motion and tap targets')
  if (errors) throw Error('Accessibility violations: ' + errors)
} finally {
  await browser.close()
}
