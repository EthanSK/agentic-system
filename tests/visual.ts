// npm run test:visual captures the public layout at design breakpoints and runs axe on the panels. — GPT-6.3 Astra
import { preview, target } from './preview.ts'
import { AxeBuilder } from '@axe-core/playwright'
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
  await capture('laptop', false)
  await audit()
  for (const [width, height] of [
    [1440, 940],
    [393, 852],
    [320, 640],
    [768, 1024],
  ]) {
    await page.setViewportSize({ width, height })
    await capture('site' + width)
    if (width === 393 || width === 1440) {
      await page.locator('[data-node=flow]').click()
      await capture('app' + width, false)
      await audit()
      await page.locator('#detail .row').first().click()
      await capture('step' + width, false)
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
  await page.goto(target + '#video/overview')
  await page.locator('video').waitFor()
  await capture('player', false)
  await audit()
  if (errors) throw Error('Accessibility violations: ' + errors)
} finally {
  await browser.close()
}
