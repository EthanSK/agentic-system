// The S is a mosaic of the real app icons, each on its own paint. Read it like a page.
// The app used most is at the top left and the order follows the directory. — Claude Opus 5.6
import { createCanvas, loadImage } from '@napi-rs/canvas'
import type { Image } from '@napi-rs/canvas'
import { apps, directoryOrder } from '../src/apps.ts'
import type { AppId } from '../src/apps.ts'
import artwork from '../src/artwork.json' with { type: 'json' }

const ink = '#080808'
const art: Partial<Record<AppId, { icon?: { file: string } }>> = artwork
const cell = 24
const edge = 3
const box = cell + 2 * edge

// Three bars, five blocks wide, joined by two legs.
function letter(leg: number) {
  const blocks: [number, number][] = []
  for (let y = 0; y < 2 * leg + 3; y++) {
    const bar = y % (leg + 1) === 0
    for (let x = 0; x < 5; x++) if (bar || x === (y <= leg ? 0 : 4)) blocks.push([x, y])
  }
  return blocks
}

export async function brand() {
  const icons: { color: string; image: Image }[] = []
  for (const id of directoryOrder) {
    const file = art[id]?.icon?.file
    if (file) icons.push({ color: apps[id].color, image: await loadImage('docs/' + file) })
  }
  if (icons.length < letter(1).length) throw Error('The mark needs ' + letter(1).length + ' app icons')

  // Use the taller letter once there is an icon for every block in it.
  const leg = icons.length < letter(2).length ? 1 : 2
  const width = 5 * cell + 2 * edge,
    height = (2 * leg + 3) * cell + 2 * edge
  const blocks = letter(leg)
  const outline = blocks.map(([x, y]) => `M${x * cell} ${y * cell}h${box}v${box}h-${box}z`).join('')
  const tiles = blocks.map(([x, y], i) => {
    const { color, image } = icons[i]
    // An SVG used as an image can’t load other files, so each icon travels inside it.
    const canvas = createCanvas(64, 64)
    const brush = canvas.getContext('2d')
    brush.imageSmoothingQuality = 'high'
    brush.drawImage(image, 0, 0, 64, 64)
    const data = canvas.toBuffer('image/webp', 90).toString('base64')
    const left = edge + x * cell,
      top = edge + y * cell
    return `<rect x="${left}" y="${top}" width="${cell}" height="${cell}" fill="${color}"/><image x="${left + 2.5}" y="${top + 2.5}" width="19" height="19" href="data:image/webp;base64,${data}"/>`
  })
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges"><path d="${outline}" fill="${ink}"/>${tiles.join('')}</svg>`

  // A browser tab needs a square. The shorter letter fills it, and every edge lands
  // on a whole pixel at 32 and 96 pixels.
  function square(unit: number, border: number, paper?: string) {
    const size = 5 * unit + 2 * border
    const canvas = createCanvas(size, size)
    const brush = canvas.getContext('2d')
    brush.imageSmoothingQuality = 'high'
    if (paper) {
      brush.fillStyle = paper
      brush.fillRect(0, 0, size, size)
    }
    const line = paper ? unit / 8 : border
    brush.fillStyle = ink
    const compact = letter(1)
    for (const [x, y] of compact)
      brush.fillRect(border + x * unit - line, border + y * unit - line, unit + 2 * line, unit + 2 * line)
    compact.forEach(([x, y], i) => {
      const { color, image } = icons[i]
      const left = border + x * unit,
        top = border + y * unit,
        inset = Math.round(unit * 0.11)
      brush.fillStyle = color
      brush.fillRect(left, top, unit, unit)
      brush.drawImage(image, left + inset, top + inset, unit - 2 * inset, unit - 2 * inset)
    })
    return canvas.toBuffer('image/png')
  }
  return { svg, width, height, favicon: square(18, 3), touch: square(28, 20, '#ffffff') }
}
