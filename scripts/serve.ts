// Run npm run preview to check the built Pages folder under its project URL. — GPT-6.3 Astra
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, watch } from 'node:fs'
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
// Only the loopback preview watches the output. A failed build never tells an old
// tab to reload. Compare bytes so restoring a file or restarting is harmless. — GPT-6.3 Astra
execFileSync(process.execPath, ['scripts/build.ts'], { stdio: 'inherit' })
function fingerprint() {
  const hash = createHash('sha256')
  for (const name of readdirSync('docs', { recursive: true, encoding: 'utf8' }).sort()) {
    const path = 'docs/' + name
    if (statSync(path).isFile()) hash.update(name).update(readFileSync(path))
  }
  return hash.digest('hex')
}
let version = fingerprint()
let timer: NodeJS.Timeout
watch('docs', { recursive: true }, () => {
  clearTimeout(timer)
  timer = setTimeout(() => {
    try { version = fingerprint() } catch (error) { console.warn(error) }
  }, 250)
})
const server = createServer((req, res) => {
  const path = new URL(req.url ?? '/', 'http://localhost').pathname
  res.setHeader('Cache-Control', 'no-store')
  if (path === prefix + 'preview-version') {
    res.end(version)
    return
  }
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
  if (filename.endsWith('.html')) {
    const script = `<script type="module">
      async function check() {
        if (document.hidden || [...document.querySelectorAll('video,audio')].some(el => !el.paused)) return;
        try {
          const res = await fetch('${prefix}preview-version');
          if (res.ok && await res.text() !== '${version}' && !document.hidden) location.reload();
        } catch { /* The preview is rebuilding. */ }
      }
      document.addEventListener('visibilitychange', check);
      setInterval(check, 1500);
    </script>`
    res.setHeader('Content-Type', types['.html'])
    res.end(readFileSync(file, 'utf8').replace('</body>', script + '</body>'))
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
