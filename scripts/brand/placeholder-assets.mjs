#!/usr/bin/env node
/**
 * Placeholder favicon set and share image (UX-12b).
 *
 *   node scripts/brand/placeholder-assets.mjs
 *
 * PLACEHOLDERS: the icons are the navbar's wordmark tile (a rounded
 * square on the brand gradient, systemBlue to systemIndigo, D-495) with
 * a lowercase "s"; the share image is the brand gradient with the
 * product name and the brand line. Codex replaces them: the logo brief
 * ai/prompts/004-logo.md for the icons, ai/prompts/005-bagikan-situs.md
 * for the share images (ai/README.md). Run this again only if the
 * placeholder itself changes; the outputs are committed.
 *
 * Writes into public/: favicon.svg, favicon.ico (32 px PNG inside),
 * icons/icon-16.png, icon-32.png, apple-touch-icon.png (180),
 * icon-192.png, icon-512.png, icon-maskable-512.png, site.webmanifest
 * and og/sigrak.jpg (1200 × 630). Renders with Chromium through
 * Playwright, which is a developer tool here, not a dependency of the
 * app: it must be importable (for example NODE_PATH pointing at a
 * global install). When python3 with Pillow is there, the PNGs are
 * reduced to 256 colours (a 512 px icon shrinks from about 260 KB to
 * 7 KB).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const publicDir = path.join(root, 'public')

/** The brand gradient's two stops in sRGB (tokens.css --primary, --info, light set). */
const BLUE = '#0068DB'
const INDIGO = '#5856D6'
const BACKGROUND = '#F2F2F7'

/** The SVG favicon. Text in system-ui, so it needs no font file. */
const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <!-- Placeholder until the SIGRAK logo (ai/prompts/004-logo.md). -->
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${BLUE}"/>
      <stop offset="1" stop-color="${INDIGO}"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="url(#g)"/>
  <text x="32" y="45" text-anchor="middle" font-family="system-ui, -apple-system, 'Segoe UI', sans-serif" font-size="42" font-weight="800" fill="#FFFFFF">s</text>
</svg>
`

const require = createRequire(import.meta.url)
let chromium
try {
  ;({ chromium } = require('playwright'))
} catch {
  console.error('Playwright is not importable. Set NODE_PATH to a folder that has it.')
  process.exit(1)
}

const fontFile = path.join(
  root,
  'node_modules/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2'
)
const font = (await readFile(fontFile)).toString('base64')
const fontFace = `@font-face{font-family:Jakarta;src:url(data:font/woff2;base64,${font}) format('woff2');font-weight:200 800}`

/** The tile at `size` px; `pad` leaves the maskable safe zone (10 % per side). */
function tileHtml(size, { pad = 0, radius = 0.22 } = {}) {
  const inner = size - pad * 2
  return `<!doctype html><html><head><style>${fontFace}
    html,body{margin:0;width:${size}px;height:${size}px;background:${pad ? BLUE : 'transparent'}}
    .t{position:absolute;left:${pad}px;top:${pad}px;width:${inner}px;height:${inner}px;
      border-radius:${pad ? 0 : Math.round(inner * radius)}px;
      background:linear-gradient(135deg,${BLUE},${INDIGO});display:flex;align-items:center;justify-content:center}
    span{font:800 ${Math.round(inner * 0.72)}px/1 Jakarta,sans-serif;color:#fff;margin-top:-${Math.round(inner * 0.08)}px}
  </style></head><body><div class="t"><span>s</span></div></body></html>`
}

const ogHtml = `<!doctype html><html><head><style>${fontFace}
  html,body{margin:0;width:1200px;height:630px}
  body{background:linear-gradient(135deg,${BLUE},${INDIGO});color:#fff;font-family:Jakarta,sans-serif;
    position:relative;overflow:hidden}
  .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.22) 1.5px,transparent 1.5px);
    background-size:28px 28px;mask-image:linear-gradient(115deg,transparent 35%,#000 100%)}
  .glow{position:absolute;width:720px;height:720px;right:-200px;top:-260px;border-radius:50%;
    background:radial-gradient(circle,rgba(255,255,255,.28),transparent 65%)}
  .c{position:absolute;left:88px;top:96px;right:88px}
  .mark{display:flex;align-items:center;gap:20px;font-weight:800;font-size:44px;letter-spacing:-.01em}
  .tile{width:72px;height:72px;border-radius:18px;background:rgba(255,255,255,.18);
    border:2px solid rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;font-size:52px;line-height:1}
  h1{margin:72px 0 0;font-size:84px;line-height:1.05;font-weight:800;letter-spacing:-.02em}
  p{margin:28px 0 0;font-size:34px;line-height:1.35;font-weight:600;max-width:880px;opacity:.95}
</style></head><body><div class="dots"></div><div class="glow"></div>
<div class="c"><div class="mark"><div class="tile"><span style="margin-top:-6px">s</span></div>SIGRAK</div>
<h1>Kerja guru, lebih sigrak.</h1>
<p>Bahan ajar dan administrasi guru SD dan MI</p></div></body></html>`

/** An .ico file that holds one PNG (allowed since Windows Vista; every browser reads it). */
function icoFromPng(png, size) {
  const header = Buffer.alloc(6)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(1, 4)
  const entry = Buffer.alloc(16)
  entry.writeUInt8(size >= 256 ? 0 : size, 0)
  entry.writeUInt8(size >= 256 ? 0 : size, 1)
  entry.writeUInt8(0, 2)
  entry.writeUInt8(0, 3)
  entry.writeUInt16LE(1, 4)
  entry.writeUInt16LE(32, 6)
  entry.writeUInt32LE(png.length, 8)
  entry.writeUInt32LE(6 + 16, 12)
  return Buffer.concat([header, entry, png])
}

const manifest = {
  name: 'SIGRAK',
  short_name: 'SIGRAK',
  description: 'Aplikasi web untuk guru dan pimpinan SD dan MI.',
  lang: 'id',
  start_url: '/',
  display: 'browser',
  background_color: BACKGROUND,
  theme_color: BLUE,
  icons: [
    { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
    {
      src: '/icons/icon-maskable-512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
}

const browser = await chromium.launch(
  process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}
)
try {
  const page = await browser.newPage({ deviceScaleFactor: 1 })
  async function shot(html, width, height, file, type = 'png') {
    await page.setViewportSize({ width, height })
    await page.setContent(html)
    await page.evaluate(() => document.fonts.ready)
    const png = await page.screenshot(
      type === 'png' ? { omitBackground: true, type } : { type, quality: 85 }
    )
    if (file) await writeFile(path.join(publicDir, file), png)
    return png
  }

  await mkdir(path.join(publicDir, 'icons'), { recursive: true })
  await mkdir(path.join(publicDir, 'og'), { recursive: true })
  await writeFile(path.join(publicDir, 'favicon.svg'), faviconSvg)
  await shot(tileHtml(16, { radius: 0.2 }), 16, 16, 'icons/icon-16.png')
  const png32 = await shot(tileHtml(32), 32, 32, 'icons/icon-32.png')
  await writeFile(path.join(publicDir, 'favicon.ico'), icoFromPng(png32, 32))
  // Apple draws its own rounded corners: a full square, no transparency.
  await shot(tileHtml(180, { pad: 0.001, radius: 0 }), 180, 180, 'icons/apple-touch-icon.png')
  await shot(tileHtml(192), 192, 192, 'icons/icon-192.png')
  await shot(tileHtml(512), 512, 512, 'icons/icon-512.png')
  await shot(tileHtml(512, { pad: 51 }), 512, 512, 'icons/icon-maskable-512.png')
  await writeFile(path.join(publicDir, 'site.webmanifest'), `${JSON.stringify(manifest, null, 2)}\n`)
  await shot(ogHtml, 1200, 630, 'og/sigrak.jpg', 'jpeg')
  console.log('Wrote the placeholder favicon set, site.webmanifest and og/sigrak.jpg in public/.')
} finally {
  await browser.close()
}

/** Fewer colours for the PNG icons, when Pillow is available (optional). */
const optimize = spawnSync(
  'python3',
  [
    '-I',
    '-c',
    [
      'import sys',
      'from PIL import Image',
      'for name in sys.argv[1:]:',
      '    image = Image.open(name)',
      '    image.quantize(256, method=Image.Quantize.FASTOCTREE).save(name, optimize=True)',
    ].join('\n'),
    ...['icon-16', 'icon-32', 'apple-touch-icon', 'icon-192', 'icon-512', 'icon-maskable-512'].map(
      (name) => path.join(publicDir, 'icons', `${name}.png`)
    ),
  ],
  { stdio: 'inherit' }
)
if (optimize.status !== 0) console.warn('PNG icons left unreduced (python3 with Pillow not found).')
