import { test } from '@japa/runner'
import router from '@adonisjs/core/services/router'
import env from '#start/env'
import { hosts, publicHost } from '#config/hosts'
import { visit } from '#tests/helpers'
import { visitPublic } from '#tests/publishing'
import { indexingAllowed, sitemapPaths } from '#publishing/search_engines'
import { readFileSync } from 'node:fs'
import app from '@adonisjs/core/services/app'

type SiteLink = {
  route: string
  href: string
  label: string
  hint?: string
  ready: boolean
  external?: 'status'
}

/** inertia/ is a separate TypeScript project, so its files load at run time (ui_components.spec.ts). */
const { allSiteLinks, siteLinks } = (await import(
  `../../inertia/${'components/marketing/site_links.ts'}`
)) as { allSiteLinks: () => SiteLink[]; siteLinks: Record<string, SiteLink> }

/**
 * Search engines (D-507): robots.txt per host, sitemap.xml from the
 * route list, and the robots meta tag. Only sigrak.com in production may
 * be indexed; app., admin., ujian., staging and local copies never.
 */

/** Runs `check` as if this server were production, then restores APP_ENV. */
async function asProduction(check: () => Promise<void>) {
  const before = env.get('APP_ENV')
  env.set('APP_ENV', 'production')
  try {
    await check()
  } finally {
    env.set('APP_ENV', before as never)
  }
}

test.group('Search engines: robots.txt', () => {
  test('every host says Disallow outside production', async ({ client, assert }) => {
    for (const host of [publicHost, hosts.app, hosts.admin, hosts.exam]) {
      const response = await client.get('/robots.txt').header('host', host)
      response.assertStatus(200)
      assert.equal(response.text(), 'User-agent: *\nDisallow: /\n', host)
      assert.include(response.header('content-type') ?? '', 'text/plain')
      assert.equal(response.header('x-robots-tag'), 'noindex, nofollow')
      assert.isUndefined(response.header('set-cookie'))
    }
  })

  test('in production sigrak.com allows crawling and names the sitemap', async ({
    client,
    assert,
  }) => {
    await asProduction(async () => {
      const response = await visitPublic(client, '/robots.txt')
      response.assertStatus(200)
      assert.equal(
        response.text(),
        `User-agent: *\nAllow: /\n\nSitemap: http://${publicHost}/sitemap.xml\n`
      )
      assert.isUndefined(response.header('x-robots-tag'))
      assert.isUndefined(response.header('set-cookie'))

      for (const area of ['app', 'admin', 'exam'] as const) {
        const closed = await visit(client, area, '/robots.txt')
        assert.equal(closed.text(), 'User-agent: *\nDisallow: /\n', area)
      }
    })
  })

  test('staging and local servers are never indexable', ({ assert }) => {
    assert.isTrue(indexingAllowed({ appEnv: 'production', domain: 'sigrak.com' }))
    assert.isTrue(indexingAllowed({ nodeEnv: 'production', domain: 'sigrak.com' }))
    // Staging runs with NODE_ENV=production; APP_ENV says what it is (D-497).
    assert.isFalse(
      indexingAllowed({ appEnv: 'staging', nodeEnv: 'production', domain: 'sigrak.com' })
    )
    // The staging domain stays closed even if APP_ENV were wrong (D-487).
    assert.isFalse(indexingAllowed({ appEnv: 'production', domain: 'sigrak.web.id' }))
    assert.isFalse(indexingAllowed({ appEnv: 'production', domain: 'SIGRAK.WEB.ID' }))
    assert.isFalse(indexingAllowed({ nodeEnv: 'development', domain: 'sigrak.test' }))
    assert.isFalse(indexingAllowed({ nodeEnv: 'test', domain: 'sigrak.test' }))
  })
})

test.group('Search engines: sitemap.xml', () => {
  test('lists every public page from the route list, and nothing else', async ({
    client,
    assert,
  }) => {
    const response = await visitPublic(client, '/sitemap.xml')
    response.assertStatus(200)
    assert.include(response.header('content-type') ?? '', 'application/xml')
    assert.isUndefined(response.header('set-cookie'))
    const xml = response.text()
    assert.match(xml, /^<\?xml version="1.0" encoding="UTF-8"\?>/)
    assert.include(xml, '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')

    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1])
    assert.deepEqual(
      locs,
      sitemapPaths().map((path) => `http://${publicHost}${path}`)
    )
    for (const path of [
      '/',
      '/fitur',
      '/harga',
      '/untuk-guru',
      '/untuk-kepala-sekolah',
      '/untuk-operator',
      '/untuk-pengawas',
      '/sd',
      '/madrasah',
      '/tentang',
      '/bantuan',
      '/keamanan',
      '/kebijakan-ai',
      '/kabar',
      '/acara',
      '/cerita-sekolah',
      '/syarat-penggunaan',
      '/kebijakan-privasi',
      '/perlindungan-data-murid',
    ]) {
      assert.include(locs, `http://${publicHost}${path}`, path)
    }
    // Articles are reached from their lists; the sitemap itself is no page.
    assert.notInclude(xml, ':slug')
    assert.notInclude(xml, 'sitemap.xml</loc>')
    assert.equal(locs[0], `http://${publicHost}/`)
  })

  test('every page in the sitemap answers 200 on sigrak.com', async ({ client, assert }) => {
    for (const path of sitemapPaths()) {
      const response = await visitPublic(client, path)
      assert.equal(response.status(), 200, path)
    }
  })

  test('the sitemap is only on sigrak.com', async ({ client }) => {
    const response = await visit(client, 'app', '/sitemap.xml')
    response.assertStatus(404)
  })
})

test.group('Search engines: site links (navbar and footer)', () => {
  test('every ready link is a routed public page with the same path', ({ assert }) => {
    const routes = new Map(sitemapPaths().map((path) => [path, true] as const))
    const named = new Map(
      (router.toJSON()[publicHost] ?? []).map((route) => [route.name, route.pattern] as const)
    )
    for (const entry of allSiteLinks()) {
      if (!entry.ready || entry.external) continue
      assert.isTrue(routes.has(entry.href), `${entry.route} ${entry.href} is in the sitemap`)
      assert.equal(named.get(entry.route), entry.href, entry.route)
    }
  })

  test('pages still to come are hidden, with the route names UX-12c uses', ({ assert }) => {
    assert.deepInclude(siteLinks.contact, { route: 'public.contact', href: '/kontak' })
    assert.deepInclude(siteLinks.demo, { route: 'public.demo', href: '/demo' })
    assert.deepInclude(siteLinks.pricingCalculator, {
      route: 'public.pricing_calculator',
      href: '/harga/hitung',
    })
    const named = new Set((router.toJSON()[publicHost] ?? []).map((route) => route.name))
    for (const entry of allSiteLinks()) {
      // A link may stay hidden after its route lands, never the reverse.
      if (!entry.ready && !entry.external) continue
      if (!entry.external) assert.isTrue(named.has(entry.route), entry.route)
    }
  })

  test('every label and hint is in marketing.json', ({ assert }) => {
    const messages = JSON.parse(
      readFileSync(app.makePath('resources/lang/id/marketing.json'), 'utf8')
    ) as Record<string, unknown>
    const lookup = (key: string) =>
      key
        .replace(/^marketing\./, '')
        .split('.')
        .reduce<unknown>(
          (node, part) => (node as Record<string, unknown> | undefined)?.[part],
          messages
        )
    for (const entry of allSiteLinks()) {
      assert.isString(lookup(entry.label), entry.label)
      if (entry.hint) assert.isString(lookup(entry.hint), entry.hint)
    }
  })
})

test.group('Search engines: robots meta tag', () => {
  test('public pages are noindex outside production', async ({ client, assert }) => {
    const response = await visitPublic(client, '/untuk-guru')
    assert.include(response.text(), '<meta name="robots" content="noindex, nofollow"')
  })

  test('in production public pages are indexable, the 404 is not', async ({ client, assert }) => {
    await asProduction(async () => {
      const page = await visitPublic(client, '/untuk-guru')
      assert.include(page.text(), '<meta name="robots" content="index, follow"')
      const missing = await visitPublic(client, '/kabar/tidak-ada')
      missing.assertStatus(404)
      assert.include(missing.text(), '<meta name="robots" content="noindex, nofollow"')
      const login = await visit(client, 'app', '/masuk')
      assert.include(login.text(), '<meta name="robots" content="noindex, nofollow"')
    })
  })
})
