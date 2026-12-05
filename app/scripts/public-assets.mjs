// Pro build step: lists the files that anyone may open without a founder's private link
// (the website pages, the certificate check page and the files those pages load).
// The Pro server reads dist-pro/_public.json and keeps everything else, including the game
// itself, for founders only.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, posix } from 'node:path'

const out = process.argv[2] ?? 'dist-pro'
const PAGES = ['founders', 'terms', 'privacy', 'refunds', 'delivery', 'contact', 'verify', 'locked']
const EXTRA = ['/favicon.svg', '/art/keyart.jpg']

const allowed = new Set(EXTRA)
const queue = []
const add = (path) => {
  if (allowed.has(path)) return
  if (!existsSync(join(out, path))) return
  allowed.add(path)
  queue.push(path)
}
const local = (ref, from) => {
  if (/^(https?:|data:|mailto:|#|\/\/)/.test(ref)) return null
  return posix.normalize(posix.join(posix.dirname(from), ref.split(/[?#]/)[0]))
}

for (const p of PAGES) {
  const page = `/${p}/index.html`
  if (!existsSync(join(out, page))) throw new Error(`Missing ${page} in ${out}. Build with VITE_EDITION=pro first.`)
  allowed.add(`/${p}/`)
  allowed.add(page)
  queue.push(page)
}

while (queue.length) {
  const file = queue.shift()
  const text = readFileSync(join(out, file), 'utf8')
  const refs = []
  if (file.endsWith('.html')) for (const m of text.matchAll(/(?:src|href)="([^"]+)"/g)) refs.push(m[1])
  if (file.endsWith('.css')) for (const m of text.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) refs.push(m[1])
  if (file.endsWith('.js')) for (const m of text.matchAll(/["'](\.\.?\/[^"']+\.(?:js|css|woff2?))["']/g)) refs.push(m[1])
  for (const r of refs) {
    const path = local(r, file)
    if (path && !path.endsWith('/') && !path.endsWith('.html')) add(path)
  }
}

const paths = [...allowed].sort()
writeFileSync(join(out, '_public.json'), JSON.stringify({ paths }, null, 1))
console.log(`_public.json: ${paths.length} public paths`)
