// Isolated test window with the same physical bounds at every viewport size. — GPT-6.3 Astra
import { chromium } from '@playwright/test'
import { site } from '../src/library.ts'

export const target = process.env.SITE_URL || 'http://127.0.0.1:43759' + new URL(site.url).pathname
if (![site.url, 'http://127.0.0.1:43759' + new URL(site.url).pathname].includes(target))
  throw Error('Unexpected server')
export async function preview() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: process.env.HEADED !== '1',
    args: [
      '--mute-audio',
      '--disable-features=HardwareMediaKeyHandling,MediaSessionService',
      '--window-size=1152,723',
      ...(process.env.WINDOW_POSITION ? ['--window-position=' + process.env.WINDOW_POSITION] : []),
    ],
  })
  return browser
}
