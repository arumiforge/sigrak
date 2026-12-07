#!/usr/bin/env node
/**
 * Placeholder share image (UX-12b), with the final logo (J-01, D-515).
 *
 *   node scripts/brand/placeholder-assets.mjs
 *
 * PLACEHOLDER: the share image is the brand gradient with the white logo
 * lockup and the brand line. Codex replaces it with the share images of
 * brief ai/prompts/005-bagikan-situs.md (ai/README.md). The favicon set
 * and the app icons are no longer made here: they are the final logo
 * files from ai/generated/install/ (J-01), copied into public/.
 *
 * Writes public/og/sigrak.jpg (1200 × 630). Renders with Chromium through
 * Playwright, which is a developer tool here, not a dependency of the
 * app: it must be importable (for example NODE_PATH pointing at a global
 * install).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const publicDir = path.join(root, 'public')

/** The brand gradient's two stops in sRGB (tokens.css --primary, --info, light set). */
const BLUE = '#0068DB'
const INDIGO = '#5856D6'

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

/** The white logo lockup (final set, J-01) for the share image. */
const logoSvg = (
  await readFile(path.join(root, 'ai/generated/install/img/logo/sigrak-logo-kecil-putih.svg'), 'utf8')
).replace('<svg ', '<svg class="logo" ')

const ogHtml = `<!doctype html><html><head><style>${fontFace}
  html,body{margin:0;width:1200px;height:630px}
  body{background:linear-gradient(135deg,${BLUE},${INDIGO});color:#fff;font-family:Jakarta,sans-serif;
    position:relative;overflow:hidden}
  .dots{position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.22) 1.5px,transparent 1.5px);
    background-size:28px 28px;mask-image:linear-gradient(115deg,transparent 35%,#000 100%)}
  .glow{position:absolute;width:720px;height:720px;right:-200px;top:-260px;border-radius:50%;
    background:radial-gradient(circle,rgba(255,255,255,.28),transparent 65%)}
  .c{position:absolute;left:88px;top:96px;right:88px}
  .logo{display:block;height:72px;width:auto}
  h1{margin:72px 0 0;font-size:84px;line-height:1.05;font-weight:800;letter-spacing:-.02em}
  p{margin:28px 0 0;font-size:34px;line-height:1.35;font-weight:600;max-width:880px;opacity:.95}
</style></head><body><div class="dots"></div><div class="glow"></div>
<div class="c">${logoSvg}
<h1>Kerja guru, lebih sigrak.</h1>
<p>Bahan ajar dan administrasi guru SD dan MI</p></div></body></html>`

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

  await mkdir(path.join(publicDir, 'og'), { recursive: true })
  await shot(ogHtml, 1200, 630, 'og/sigrak.jpg', 'jpeg')
  console.log('Wrote the placeholder share image public/og/sigrak.jpg.')
} finally {
  await browser.close()
}
