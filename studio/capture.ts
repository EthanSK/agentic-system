// Serve the film set to an isolated browser and photograph it one frame at a time. The browser only
// receives the files listed here. Any other request stops the render.
import { readFileSync } from 'node:fs'
import { build } from 'esbuild'
import { createCanvas } from '@napi-rs/canvas'
import { preview } from '../tests/preview.ts'
import type { Story } from '../src/stories.ts'
import { appIcon } from './fingerprint.ts'
import { frame } from './storyboard.ts'
import type { Beat } from './storyboard.ts'
import { displayFont, fonts } from './typeface.ts'
import { texture } from './wash.ts'

const origin = 'http://films.localhost/'
type Asset = { contentType: string; body: Buffer | string }

// The site’s paint on neutral grey, ready for an overlay blend. Chrome may decode larger images after the
// frame is drawn, so stay under 512 KB of pixels.
function paint() {
  const paper = createCanvas(352, 352),
    p = paper.getContext('2d')
  p.fillStyle = '#808080'
  p.fillRect(0, 0, paper.width, paper.height)
  p.globalAlpha = 0.7
  p.drawImage(texture, 0, 0, paper.width, paper.height)
  return paper.toBuffer('image/png')
}

export async function openSet() {
  const { outputFiles } = await build({
    entryPoints: ['studio/screen.ts'],
    bundle: true,
    format: 'esm',
    target: 'es2022',
    write: false,
  })
  const assets = new Map<string, Asset>([
    ['demo.html', { contentType: 'text/html; charset=utf-8', body: readFileSync('studio/demo.html') }],
    ['screen.js', { contentType: 'text/javascript; charset=utf-8', body: outputFiles[0].text }],
    ['wash.png', { contentType: 'image/png', body: paint() }],
    ['display.otf', { contentType: 'font/otf', body: await displayFont() }],
  ])
  for (const [pkg, file, , label] of fonts)
    assets.set(label + '.woff2', {
      contentType: 'font/woff2',
      body: readFileSync(`node_modules/${pkg}/files/${file}.woff2`),
    })

  const problems: string[] = []
  const check = () => {
    if (problems.length) throw Error('Film set: ' + problems.join('\n'))
  }
  const browser = await preview()
  try {
    const context = await browser.newContext({
      viewport: { width: frame.width, height: frame.height },
      deviceScaleFactor: 1,
      colorScheme: 'light',
      reducedMotion: 'no-preference',
    })
    const page = await context.newPage()
    page.on('pageerror', (error) => problems.push(error.message))
    await context.route('**/*', async (route) => {
      const url = route.request().url()
      const asset = url.startsWith(origin) ? assets.get(new URL(url).pathname.slice(1)) : undefined
      if (asset) return route.fulfill(asset)
      problems.push('Unexpected request for ' + url)
      return route.abort()
    })
    await page.goto(origin + 'demo.html', { waitUntil: 'networkidle' })
    check()
    // Chrome has already laid out the scene at this exact time. Capture its lossless surface
    // without waiting on animation heuristics intended for user-driven UI tests.
    const camera = await context.newCDPSession(page)
    const shoot = async (t: number) => {
      await page.evaluate((at) => window.director.draw(at), t)
      const { data } = await camera.send('Page.captureScreenshot', {
        format: 'png',
        optimizeForSpeed: true,
        clip: { x: 0, y: 0, width: frame.width, height: frame.height, scale: frame.density },
      })
      const image = Buffer.from(data, 'base64')
      // Chrome can silently round the screen scale when running without a window.
      const width = image.readUInt32BE(16), height = image.readUInt32BE(20)
      if (width !== frame.width * frame.density || height !== frame.height * frame.density)
        throw Error(`Expected a full-resolution film frame, got ${width} × ${height}`)
      check()
      return image
    }
    return {
      // Offer only the icons of the apps in this film, the same list its fingerprint covers.
      async load(story: Story, beats: Beat[], total: number) {
        for (const name of [...assets.keys()]) if (name.startsWith('icons/')) assets.delete(name)
        for (const { app } of story.steps)
          assets.set('icons/' + app + '.webp', {
            contentType: 'image/webp',
            body: readFileSync(appIcon(app).file),
          })
        const poster = await page.evaluate(({ id, beats, total }) => window.director.load(id, beats, total), {
          id: story.id,
          beats,
          total,
        })
        await shoot(0)
        return poster
      },
      shoot,
      close: () => browser.close(),
    }
  } catch (error) {
    await browser.close()
    throw error
  }
}
