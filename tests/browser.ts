// Exercise the actual static site under the same project prefix as GitHub Pages. — GPT-6.3 Astra
import assert from 'node:assert/strict'
import { expect } from '@playwright/test'
import { readFileSync } from 'node:fs'
import type { Edition } from '../scripts/credits.ts'
import { preview, target } from './preview.ts'
import { apps, appIds, directoryOrder, featuredApps, groups } from '../src/apps.ts'
import { stories } from '../src/stories.ts'
import { wandReview } from '../src/review.ts'
import { paths, related, features, timelines, results, destinations, projectImage, pointerColours } from '../src/library.ts'
const browser = await preview()
try {
  const context = await browser.newContext({ viewport: { width: 1120, height: 618 } })
  const page = await context.newPage()
  // Keep tests out of the computer’s clipboard. — GPT-6.3 Astra
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (text: string) => {
          if (document.documentElement.dataset.denyCopy) throw new Error('Clipboard unavailable')
          document.documentElement.dataset.copied = text
        },
      },
    }),
  )
  const failures: string[] = []
  const bonusAssets = new Set<string>()
  page.on('request', (req) => {
    const path = new URL(req.url()).pathname
    if (/\/(crunch\.webp|some-time-later\.woff2)$/.test(path)) bonusAssets.add(path)
  })
  page.on('pageerror', (error) => failures.push(error.message))
  page.on('response', (resp) => {
    if (resp.status() >= 400) failures.push(resp.url() + ' ' + resp.status())
  })
  page.setDefaultTimeout(5500)
  const find = (s: string) => page.locator(s)
  const click = (s: string) => find(s).click()
  const checkClosed = () => expect(find('#detail')).not.toBeVisible()
  const close = async () => {
    await click('#detail [data-close]')
    await checkClosed()
  }
  const noOverflow = async () => {
    const wide = await page.evaluate(() =>
      Array.from(
        document.querySelectorAll(
          'html,dialog[open],.step,.step-head,.steps,.dialog-content,.page-actions,.app-head,.chips,.actions,.dialog-bar',
        ),
      )
        .filter((el) => el.scrollWidth > el.clientWidth + 2)
        .map((el) => el.className || el.tagName),
    )
    assert.deepEqual(wide, [], page.url() + ' has horizontal overflow in ' + wide.join(', '))
  }
  await page.goto(target, { waitUntil: 'networkidle' })
  console.log('Testing', page.url(), await page.title())
  await expect(find('.lede')).toContainText('Agentic Setup')
  await expect(find('.pitch a')).toHaveText([apps.mouse.name, apps.flow.name])
  await expect(find('.film-card h3').first()).toHaveText(stories[0].title)
  await expect(find('[data-node]')).toHaveCount(8)
  await expect(find('video')).toHaveCount(0)
  const still = async () =>
    find('.power img').evaluate(async (img) => {
      const before = getComputedStyle(img).transform
      await new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done())))
      return getComputedStyle(img).transform === before
    })
  assert.equal(await still(), false, 'The map should be animated')
  const power = find('.power')
  assert.deepEqual([...bonusAssets], [new URL('some-time-later.woff2', target).pathname])
  await power.click()
  await expect(find('.future')).toBeVisible()
  await expect(find('.power .frames')).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  assert.ok(await page.evaluate(() => document.fonts.check('48px "Some Time Later"')))
  assert.equal(bonusAssets.size, 2)
  await expect(power).toHaveAttribute('aria-pressed', 'false', { timeout: 6000 })
  await expect(find('.future')).toBeHidden()
  await power.focus()
  await page.keyboard.press('Enter')
  await expect(find('.future')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(power).toHaveAttribute('aria-pressed', 'false')
  await click('#motion')
  await expect(find('.system')).toHaveClass(/paused/)
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await still(), true, 'Animation setting should survive a reload')
  await power.click()
  await expect(find('.future')).toBeVisible()
  const stillPose = await power.locator('.frames').evaluate(async (c) => {
    const canvas = c as HTMLCanvasElement
    const first = canvas.toDataURL()
    await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
    return first === canvas.toDataURL()
  })
  assert.equal(stillPose, true)
  await power.click()
  await expect(find('.future')).toBeHidden()
  await click('#motion')
  console.log('PASS Future lettering, on-demand poses, automatic return, keyboard toggle and paused still')
  await find('[data-node=flow]').hover()
  await expect(find('[data-key=codex]')).toHaveClass(/lit/)
  await expect(find('[data-node=bridge]')).toHaveClass(/dim/)
  await expect(find('[data-branch=model]')).toHaveAttribute('href', '#app/model')
  await expect(find('[data-node=codex] .mode')).toHaveText(['Computer Use', 'Voice Mode', 'Ultrafast'])
  await click('[data-node=flow]')
  await expect(find('#detail-title')).toHaveText('Agent Flow')
  await expect(find('#detail a[href="#app/media"]').first()).toBeVisible()
  await click('#detail .row[href="#workflow/overview/2"]')
  await expect(find('.step h3')).toHaveText(stories[0].steps[1].title)
  await page.keyboard.press('ArrowRight')
  await expect(find('.step h3')).toHaveText(stories[0].steps[2].title)
  await click('.step summary')
  await click('.step .chip')
  await expect(find('#detail-title')).toHaveText('Codex')
  await click('#back')
  await expect(find('details[open]')).toHaveCount(1)
  await expect(find('.step .chip')).toBeFocused()
  await page.goBack()
  await expect(find('#detail-title')).toHaveText('Agent Flow')
  await page.goForward()
  await expect(find('.step h3')).toHaveText(stories[0].steps[2].title)
  await close()
  await expect(find('[data-node=flow]')).toBeFocused()
  await page.keyboard.press('/')
  await expect(find('#query')).toBeFocused()
  const idsIn = (container: string) =>
    find(container + ' .directory-card:visible').evaluateAll((cards) =>
      cards.map((c) => c.getAttribute('data-id')),
    )
  assert.deepEqual(await idsIn('#matches'), featuredApps)
  for (const id of featuredApps) {
    await find('#query').fill(apps[id].name)
    await expect(find('#matches a').first()).toHaveAttribute('data-id', id)
  }
  const daily = find('#daily-health-check a')
  const skillURL = await daily.getAttribute('href')
  assert.ok(skillURL)
  await find('#query').fill('daily-health-check')
  await expect(find('#matches .health-note')).toHaveAttribute('href', skillURL)
  await expect(find('#matches')).not.toContainText('No results')
  await find('#query').fill('BetterGit')
  await expect(find('#matches .health-note')).toHaveCount(0)
  await expect(find('#matches a').first()).toHaveAttribute('data-id', 'git')
  await find('#query').fill('missing query 5544')
  await expect(find('#matches')).toContainText('No results')
  await find('#query').fill('agent bridge')
  await click('#matches [data-id=bridge]')
  await click('#back')
  await expect(find('#query')).toHaveValue('agent bridge')
  await close()
  await page.keyboard.press('/')
  await find('#query').fill('pointer colours')
  await click('#matches .pointer-link')
  await checkClosed()
  await expect(find('#pointer')).toBeInViewport()
  const copyButtons = find('.pointer-colour button')
  for (const [i, value] of Object.values(pointerColours).entries()) {
    await copyButtons.nth(i).press('Enter')
    await expect(find('html')).toHaveAttribute('data-copied', value.slice(1))
    await expect(copyButtons.nth(i)).toContainText('Copied')
  }
  await page.evaluate(() => document.documentElement.dataset.denyCopy = '1')
  await copyButtons.first().click()
  await expect(find('#pointer [role=status]')).toBeVisible()
  await find('.pointer-colour code').first().dblclick()
  assert.equal(await page.evaluate(() => String(getSelection())), pointerColours.fill.slice(1))
  await page.evaluate(() => delete document.documentElement.dataset.denyCopy)
  await copyButtons.first().click()
  await expect(find('#pointer [role=status]')).toHaveClass('sr')
  console.log('PASS pointer colours, keyboard copying, denied clipboard and retry')
  const profile = (id: string) => find('#review-profiles [data-profile=' + id + ']')
  const advice = find('#detail [data-check]')
  await expect(profile('engineer')).toHaveAttribute('aria-pressed', 'true')
  await profile('vibe').press('Space')
  await expect(profile('vibe')).toBeFocused()
  await expect(find('#review-profiles [data-check]')).toHaveText(wandReview.steps[0].check.vibe)
  await click('#review-profiles a')
  await expect(find('#detail [data-profile=vibe]')).toHaveAttribute('aria-pressed', 'true')
  for (const [i, id] of (['git', 'wand'] as const).entries())
    await expect(find('.setup-links a').nth(i)).toHaveAttribute('href', destinations[apps[id].link])
  for (const [i, step] of wandReview.steps.entries()) {
    if (i) await click('#next')
    await expect(advice).toHaveText(step.check.vibe)
    await click('#detail [data-profile=engineer]')
    await expect(advice).toHaveText(step.check.engineer)
    await expect(profile('engineer')).toHaveAttribute('aria-pressed', 'true')
    await click('#detail [data-profile=vibe]')
  }
  await click('.step-head a')
  await click('#back')
  await expect(advice).toHaveText(wandReview.steps.at(-1)!.check.vibe)
  await close()
  await expect(profile('vibe')).toHaveAttribute('aria-pressed', 'true')
  await expect(find('#review-profiles a')).toBeFocused()
  console.log('PASS keyboard, both review profiles at every step, setup links and Back')
  const recovery = '#workflows .lead [href="#workflow/recording"]'
  await click(recovery)
  await expect(find('.steps [aria-current]')).toHaveText('OBS++')
  await click('#next')
  await expect(find('.steps [aria-current]')).toHaveText('Agent Flow')
  await click('#next')
  await expect(find('.steps [aria-current]')).toHaveText('Codex')
  const guide = find('.workflow .section-top a')
  await expect(guide).toHaveAttribute('href', 'https://ethansk.github.io/ethan-setup/#recording')
  await expect(guide).toHaveAttribute('target', '_blank')
  await click('#next')
  await expect(find('.steps [aria-current]')).toHaveText(apps.recovery.name)
  await click('.step .chip')
  await expect(find('#detail .visit')).toHaveAttribute('href', destinations[apps.recovery.link])
  await click('#back')
  await expect(guide).toBeVisible()
  await expect(find('.steps [aria-current]')).toHaveText(apps.recovery.name)
  await close()
  await expect(find(recovery)).toBeFocused()
  console.log('PASS recording guide, app handoffs and return to the same step')
  await click('#workflows .lead [href="#workflow/music"]')
  await click('.steps [href="#workflow/music/4"]')
  await click('.step .chip')
  await expect(find('#detail-title')).toHaveText('Soundpost')
  await expect(find('#detail .extra-action')).toHaveCount(2)
  await click('#detail .browse-links')
  await find('#query').fill('Soundpost')
  await expect(page).toHaveURL(target + '#connections/soundpost')
  await expect(find('#matches .pair')).toHaveCount(7)
  await expect(find('#matches .extra-action')).toHaveCount(2)
  await click('#matches [href="#app/gong"]')
  await expect(find('#detail .visit')).toHaveAttribute('href', destinations[apps.gong.link])
  await click('#back')
  await expect(find('#query')).toHaveValue('Soundpost')
  await find('#query').fill('soundpost pause chrome')
  await expect(find('#matches .pair')).toHaveCount(1)
  await expect(find('#matches .extra-action')).toContainText('Agent Flow Bridge')
  await close()
  console.log('PASS Soundpost workflow, related tools, optional settings, connection filter and Back')
  // The workflows show the tools in step order. An app can occur more than once
  // in a task, but it should only add one task to the highlighted total.
  const chain = find('#workflows .chain [data-app="flow"]:visible').first()
  const traced = related('flow')
  const featuredLayout = () =>
    find('#workflows .lead .run-head').evaluateAll((links) =>
      links.map((link) => [link.clientWidth, link.clientHeight, getComputedStyle(link).textTransform]),
    )
  await chain.focus()
  const unmarked = await featuredLayout()
  await page.keyboard.press('Enter')
  assert.deepEqual(await featuredLayout(), unmarked)
  await expect(chain).toHaveAttribute('aria-pressed', 'true')
  await expect(find('#trace')).toContainText(traced.length + ' of ' + paths.length)
  assert.deepEqual(
    (
      await find('#workflows .run.uses:visible .run-head').evaluateAll((links) =>
        links.map((link) => link.getAttribute('href')),
      )
    ).sort(),
    traced.map((path) => '#workflow/' + path.id).sort(),
  )
  await click('#trace a')
  await expect(find('#detail-title')).toHaveText(apps.flow.name)
  await close()
  await expect(find('#trace')).toBeVisible()
  await find('#filter').focus()
  await page.keyboard.press('Escape')
  await expect(find('#filter')).toBeFocused()
  await expect(find('#trace')).toBeVisible()
  await find('#untrace').focus()
  await page.keyboard.press('Escape')
  await expect(find('#trace')).toBeHidden()
  await expect(chain).toBeFocused()
  await expect(find('#workflows .run:visible')).toHaveCount(features.length)
  await chain.click()
  const codex = find('#more-workflows .chain [data-app="codex"]:visible').first()
  await codex.click()
  await expect(find('#trace')).toContainText(apps.codex.name + ' in ' + related('codex').length)
  await expect(chain).toHaveAttribute('aria-pressed', 'false')
  await codex.click()
  await expect(find('#trace')).toBeHidden()
  await expect(find('#more')).toBeFocused()
  await click('#more')
  await expect(find('#workflows a.run-head:visible')).toHaveCount(paths.length)
  for (const path of paths) {
    const buttons = find('#workflows .run:has(a[href="#workflow/' + path.id + '"]) .chain button')
    assert.deepEqual(
      await buttons.evaluateAll((els) => els.map((el) => el.getAttribute('data-app'))),
      path.steps.map((step) => step.app),
    )
  }
  await click('#more')
  console.log('PASS ordered workflow links, app tracing, related task counts, detail and keyboard return')
  assert.deepEqual(await idsIn('.directory'), featuredApps)
  await click('#all-apps')
  assert.deepEqual(await idsIn('.directory'), directoryOrder)
  await expect(find('.directory [data-id="' + directoryOrder[featuredApps.length] + '"]')).toBeFocused()
  await click('#all-apps')
  assert.deepEqual(await idsIn('.directory'), featuredApps)
  await expect(daily).toBeVisible()
  await find('#filter').fill('daily checks')
  await expect(daily).toBeVisible()
  await expect(find('#empty')).toBeHidden()
  await expect(find('#count')).toHaveText('1 result shown')
  await find('#filter').fill('not-a-check')
  await expect(daily).toBeHidden()
  await click('#reset')
  await expect(daily).toBeVisible()
  console.log('PASS Daily Health Check side note, both searches and filter reset')
  // Multi-word search matches descriptions that mention both “control” and “hands”.
  await find('#filter').fill('Control Hand')
  assert.deepEqual(await idsIn('.directory'), results('Control Hand', 'All').found)
  await expect(find('.directory [data-id="hand"]')).toHaveCount(0)
  await find('#filter').fill('Stats Widget')
  assert.equal((await idsIn('.directory'))[0], 'stats')
  await find('#filter').fill('BetterGit')
  assert.deepEqual(await idsIn('.directory'), ['git'])
  await find('#filter').fill('')
  assert.deepEqual(await idsIn('.directory'), featuredApps)
  for (const g of groups) {
    await click('[data-group="' + g + '"]')
    assert.deepEqual(await idsIn('.directory'), results('', g).found)
  }
  await find('#filter').fill('nonexistent')
  await click('#reset')
  assert.deepEqual(await idsIn('.directory'), featuredApps)
  console.log('PASS animation, related apps, search, category filters, keyboard navigation and history')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 604 })
  await click('#menu')
  await click('#nav a[href="#apps"]')
  await expect(find('#nav')).not.toBeVisible()
  await expect(find('.system')).toHaveClass(/paused/)
  await noOverflow()
  assert.deepEqual(await idsIn('.directory'), featuredApps)
  await click('#all-apps')
  await expect(find('.directory .app-icon')).toHaveCount(appIds.filter((id) => projectImage(id, 'icon')).length)
  for (const id of appIds) {
    await click('.directory [data-id="' + id + '"]')
    await expect(find('#detail-title')).toHaveText(apps[id].name)
    await expect(find('#detail .visit')).toHaveAttribute('href', destinations[apps[id].link])
    await expect(find('#detail .app-head .app-icon')).toHaveCount(projectImage(id, 'icon') ? 1 : 0)
    await expect(find('#detail .visit .app-card')).toHaveCount(projectImage(id, 'card') ? 1 : 0)
    await find('#detail .app-intro img').evaluateAll(async (images) => {
      await Promise.all(images.map((image) => (image as HTMLImageElement).decode()))
    })
    await noOverflow()
    await close()
  }
  await click('#more')
  for (const s of paths) {
    await click('#workflows a[href="#workflow/' + s.id + '"]')
    for (const [i, step] of s.steps.entries()) {
      await expect(find('.step h3')).toHaveText(step.title)
      await expect(find('.steps [aria-current]')).toContainText(apps[step.app].name)
      if (i === 0) await click('.step summary')
      await expect(find('.step details')).toHaveAttribute('open', '')
      await expect(find('details p')).toBeVisible()
      await expect(find('details p')).toHaveText(step.detail)
      await noOverflow()
      await click('.page-actions .primary')
      if (i === s.steps.length - 1) await expect(find('.step h3')).toHaveText(s.steps[0].title)
    }
    await close()
  }
  console.log(
    'PASS mobile menu and all',
    appIds.length,
    'tools,',
    paths.length,
    'workflows, including every expanded step',
  )
  await page.setViewportSize({ width: 1000, height: 650 })
  await page.goto(target + '#app/flow')
  await page.reload()
  await click('#detail .row[href="#workflow/overview/2"]')
  await close()
  assert.equal(page.url(), target)
  await page.goto(target + '#workflow/machines/2')
  // Ethan’s scroll jump occurred on the first switch after scrolling part-way
  // down the dialog. A fresh dialog at the top can miss this regression.
  for (const [width, height] of [
    [938, 570],
    [390, 737],
    [320, 590],
    [1000, 650],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => document.fonts.ready)
    await find('#detail').evaluate((el) => (el.scrollTop = 45))
    const position = () => find('.steps').evaluate((el) => [el.getBoundingClientRect().top, window.scrollY])
    const before = await position()
    for (const index of [3, 0, 2, 1]) {
      await find('.steps a').nth(index).click()
      await expect(find('.steps [aria-current]')).toHaveAttribute('href', '#workflow/machines/' + (index + 1))
      const after = await position()
      assert.ok(
        after.every((value, i) => Math.abs(value - before[i]) <= 1),
        'Jump at ' + width + ' from ' + before + ' to ' + after,
      )
    }
  }
  await click('#detail .section-top a')
  await expect(find('video')).toHaveJSProperty('paused', false)
  await expect(find('.chapters [aria-current=time]')).toHaveAttribute('data-seek', '1')
  await click('#copy')
  await expect(find('html')).toHaveAttribute('data-copied', target + '#video/machines/2')
  await click('#read-step')
  await expect(find('.step h3')).toHaveText(stories.find((s) => s.id === 'machines')!.steps[1].title)
  await page.keyboard.press('Escape')
  await checkClosed()
  for (const movie of stories) {
    await click('.film-card[href="#video/' + movie.id + '"]')
    await expect(find('video')).toHaveJSProperty('paused', false)
    await page.waitForFunction(() => document.querySelector('video')!.currentTime > 0.05)
    await find('video').evaluate((v) => {
      ;(v as HTMLVideoElement).textTracks[0].mode = 'showing'
    })
    await page.waitForFunction(() => !!document.querySelector('video')!.textTracks[0].cues?.length)
    const last = movie.steps.length - 1
    await click('.chapters button[data-seek="' + last + '"]')
    await expect
      .poll(() => find('video').evaluate((v) => (v as HTMLVideoElement).currentTime))
      .toBeGreaterThanOrEqual(timelines[movie.id].starts[last] - 0.01)
    await expect(find('.chapters [aria-current=time]')).toHaveAttribute('data-seek', String(last))
    await click('.transcript summary')
    await expect(find('.transcript')).toContainText(movie.steps[0].text)
    await click('.transcript button[data-seek="0"]')
    await expect(find('.chapters [aria-current=time]')).toHaveAttribute('data-seek', '0')
    await close()
    await expect(find('video')).toHaveCount(0)
  }
  assert.deepEqual(failures, [])
  console.log(
    'PASS direct links, chapter links, ' +
      stories.length +
      ' video decodes, caption loads, seeking, transcript and cleanup',
  )
  await page.route('**/media/voice.mp4*', (route) => route.abort())
  await click('.film-card[href="#video/voice"]')
  await click('#media-error a')
  await expect(find('.step h3')).toHaveText(stories[1].steps[0].title)
  await close()
  assert.deepEqual(failures, [])
  console.log('PASS offline video fallback')
  // Use the maintained record so a real redesign exercises these same checks. — GPT-6.3 Astra
  const editions: Edition[] = JSON.parse(readFileSync('src/credits.json', 'utf8'))['agentic-system']
  const current = editions.at(-1)!
  const credit = find('[data-ethan-credits]')
  const by = credit.getByRole('button', { name: /Designed by/ })
  const history = credit.getByRole('dialog', { name: 'Website history' })
  await expect(by).toHaveText(`Designed by ${current.design ?? 'Unknown'} Written by ${current.writing ?? 'Unknown'}`,
    { useInnerText: true })
  await by.press('Enter')
  await expect(history).toBeVisible()
  assert.deepEqual(await history.locator('time').evaluateAll(rows => rows.map(row => row.getAttribute('datetime'))),
    editions.map(row => row.date).reverse())
  await page.keyboard.press('Escape')
  await expect(by).toBeFocused()
  await by.click()
  await history.getByRole('button', { name: 'Close' }).click()
  await expect(history).toBeHidden()
  console.log('PASS model credits, ordered history, focus and closing controls')
  assert.deepEqual(failures, [])
  // Test both HTML and runtime fallbacks with genuinely unavailable artwork.
  const missing = await browser.newPage()
  await missing.route('**/media/apps/flow*.webp*', (route) => route.abort())
  await missing.goto(target + '#app/flow', { waitUntil: 'networkidle' })
  await expect(missing.locator('.directory [data-id="flow"] .tile svg')).toBeVisible()
  await expect(missing.locator('#detail .app-head .tile svg')).toBeVisible()
  await expect(missing.locator('#detail .app-intro img')).toHaveCount(0)
  await expect(missing.locator('#detail .visit')).toBeVisible()
  await expect(missing.locator('#detail .visit')).toHaveAttribute('href', destinations[apps.flow.link])
  await missing.close()
  console.log('PASS missing icon and project preview fallback')
} finally {
  await browser.close()
}
