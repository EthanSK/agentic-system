// Run node scripts/serve.ts to check the built Pages folder under its project URL. — GPT-6.3 Astra
import { createServer } from 'node:http'
import { readFileSync, existsSync, statSync, createReadStream } from 'node:fs'
import { extname } from 'node:path'
import { site } from '../src/library.ts'
const prefix = new URL(site.url).pathname
const types: Record<string, string> = {
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.vtt': 'text/vtt',
  '.jpg': 'image/jpeg',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
}
const server = createServer((req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname
  const filename = path.slice(prefix.length) || 'index.html'
  const file = 'docs/' + filename
  if (path === '/') {
    res.writeHead(302, { location: prefix })
    res.end()
    return
  }
  if (
    !path.startsWith(prefix) ||
    !/^([a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.[a-z0-9]+$/.test(filename) ||
    !existsSync(file)
  ) {
    res.writeHead(404, { 'Content-Type': 'text/html' })
    res.end(readFileSync('docs/404.html'))
    return
  }
  const size = statSync(file).size
  const partial = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range ?? '')
  const start = partial ? Number(partial[1]) : 0,
    end = partial?.[2] ? Math.min(Number(partial[2]), size - 1) : size - 1
  if (end < start) {
    res.writeHead(416)
    res.end()
    return
  }
  res.writeHead(partial ? 206 : 200, {
    'Content-Type': types[extname(file)] ?? 'application/octet-stream',
    'Content-Length': end - start + 1,
    'Accept-Ranges': 'bytes',
    ...(partial ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {}),
  })
  if (req.method === 'HEAD') res.end()
  else createReadStream(file, { start, end }).pipe(res)
})
server.listen(43759, '127.0.0.1', () => console.log('http://127.0.0.1:43759' + prefix))
