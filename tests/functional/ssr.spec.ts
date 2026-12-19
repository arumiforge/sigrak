import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import User from '#models/user'
import { hosts } from '#config/hosts'
import { createSchool, createTeacher } from '#tests/helpers'
import { cookieOf, signIn } from '#tests/accounts'
import { visitPublic } from '#tests/publishing'
import { setFeatureTarget, setGlobalSetting } from '#tests/settings'
import { settings } from '#configuration/settings'

/**
 * Server-side rendering (D-503, UX-12): the public site, the sign-in
 * pages and the error pages arrive as finished HTML (search engines,
 * share previews, first paint), and nothing of one visitor ever shows up
 * in another visitor's page. App pages stay client-rendered (D-389).
 */

/** The text inside the server-rendered root, i.e. what React produced on the server. */
function ssrRoot(html: string) {
  const match = /<div data-server-rendered="true" id="app">([\s\S]*)<\/div>\s*<\/body>/.exec(html)
  return match ? match[1] : null
}

/** The server-rendered root of a page on sigrak.com. */
async function publicRoot(client: Parameters<typeof visitPublic>[0], path: string) {
  const response = await visitPublic(client, path)
  return ssrRoot(response.text())
}

test.group('SSR: public site', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())

  test('the home page is rendered on the server with its share preview', async ({
    client,
    assert,
  }) => {
    const response = await visitPublic(client, '/')
    response.assertStatus(200)
    const html = response.text()
    const root = ssrRoot(html)
    assert.isNotNull(root, 'the page is server-rendered')
    assert.include(root!, 'Kerja guru,')
    assert.include(root!, 'lebih sigrak.')
    assert.include(root!, 'Satu hari mengajar dengan SIGRAK')
    assert.include(root!, 'Data sekolah tetap milik sekolah')
    // Indexing is for production sigrak.com only (D-507, search_engines.spec.ts).
    assert.include(html, '<meta name="robots" content="noindex, nofollow"')
    assert.match(html, /<title[^>]*>Bahan ajar dan administrasi guru SD dan MI · SIGRAK<\/title>/)
    assert.include(html, 'name="description"')
    assert.include(html, 'property="og:title"')
    assert.include(html, 'rel="canonical" href="http://sigrak.test/"')
    // One title only: the layout's fallback title gives way to the page's.
    assert.lengthOf(html.match(/<title/g) ?? [], 1)
    assert.isUndefined(response.header('set-cookie'))
    assert.equal(response.header('cache-control'), 'public, max-age=300')
    assert.include(response.header('vary') ?? '', 'X-Inertia')
    assert.include(response.header('content-security-policy') ?? '', "default-src 'self'")
  })

  test('Fitur and Harga render their content on the server', async ({ client, assert }) => {
    const features = await publicRoot(client, '/fitur')
    assert.include(features!, 'Semua fitur SIGRAK')
    assert.include(features!, 'Di Kelas: tetap jalan tanpa sinyal')
    assert.include(features!, 'Segera hadir')

    const pricing = await publicRoot(client, '/harga')
    assert.include(pricing!, 'Harga per tahun ajaran')
    assert.include(pricing!, 'Rp60.000')
    assert.include(pricing!, 'Rp100.000')
    // The SIGRAK Pengawas price is not decided (D-500): no number, an honest note.
    assert.include(pricing!, 'Harga diumumkan saat langganan dibuka')
    // Every condition's answer is in the HTML (details/summary), not behind JavaScript.
    assert.include(pricing!, 'Guru boleh mencoba Game kelas selama 7 hari')
  })

  for (const [path, heading, title, extra] of [
    [
      '/untuk-guru',
      'Siapkan pelajaran besok dalam satu sore',
      'SIGRAK untuk guru SD dan MI',
      'Yang perlu Anda siapkan: kunci AI',
    ],
    [
      '/untuk-kepala-sekolah',
      'Lihat kelengkapan guru tanpa mengumpulkan berkas',
      'SIGRAK untuk kepala sekolah',
      'Cukup beberapa menit setiap minggu',
    ],
    [
      '/untuk-operator',
      'Awal tahun ajaran, beres dalam empat langkah',
      'SIGRAK untuk operator sekolah',
      'Buku Induk dan sinkron data Dapodik sedang kami siapkan.',
    ],
    [
      '/untuk-pengawas',
      'Pantau sekolah binaan dari data yang sama dengan guru',
      'SIGRAK untuk pengawas sekolah',
      'Jumlahnya ditetapkan Tim SIGRAK.',
    ],
    ['/sd', 'Dibuat untuk cara kerja SD', 'SIGRAK untuk SD', 'Enam mapel Pendidikan Agama'],
    [
      '/madrasah',
      'Untuk madrasah ibtidaiyah, sejak awal',
      'SIGRAK untuk madrasah ibtidaiyah',
      'Kurikulum Berbasis Cinta di RPM',
    ],
    [
      '/tentang',
      'Agar sore hari guru kembali untuk murid dan keluarga',
      'Tentang SIGRAK',
      'Berpijak pada kebijakan, leluasa berinovasi',
    ],
    ['/keamanan', 'Cara kami menjaga data sekolah', 'Keamanan data', 'Cadangan dan pemulihan'],
    ['/kebijakan-ai', 'Cara SIGRAK memakai AI', 'Kebijakan AI', 'Murid tidak memakai AI'],
    ['/bantuan', 'Apa yang bisa kami bantu?', 'Bantuan', 'Lupa kata sandi'],
  ] as const) {
    test(`${path} is rendered on the server with its share preview`, async ({ client, assert }) => {
      const response = await visitPublic(client, path)
      response.assertStatus(200)
      const html = response.text()
      const root = ssrRoot(html)
      assert.isNotNull(root, `${path} is server-rendered`)
      assert.match(root!, new RegExp(`<h1[^>]*>${heading.replace('?', '\\?')}</h1>`))
      assert.include(root!, extra)
      assert.include(html, `${title} · SIGRAK</title>`)
      assert.include(html, `rel="canonical" href="http://sigrak.test${path}"`)
      assert.include(html, 'property="og:image"')
      assert.lengthOf(html.match(/<h1/g) ?? [], 1)
      // Every text is translated: a missing key would show as "marketing.…".
      assert.notMatch(root!, /marketing\.[a-z_]+\./)
      assert.isUndefined(response.header('set-cookie'))
      assert.equal(response.header('cache-control'), 'public, max-age=300')
    })
  }

  test('features whose slice has not shipped say "Segera hadir"', async ({ client, assert }) => {
    // The principal and pengawas portals are slice 7 (ship_status.ts).
    for (const path of ['/untuk-kepala-sekolah', '/untuk-pengawas', '/untuk-guru']) {
      assert.include((await publicRoot(client, path))!, 'Segera hadir', path)
    }
  })

  test('the navbar and footer link the new pages, never a missing one', async ({
    client,
    assert,
  }) => {
    const root = (await publicRoot(client, '/'))!
    for (const href of [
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
    ]) {
      assert.include(root, `href="${href}"`, href)
    }
    // Pages that do not exist yet are hidden (site_links.ts, ready: false).
    for (const href of ['/praktik-baik', '/apa-yang-baru', '/panduan', '/mitra', '/karier']) {
      assert.notInclude(root, `href="${href}"`, href)
    }
  })

  test('prices and menus come from their settings (prices.*, site.menus)', async ({
    client,
    assert,
  }) => {
    const before = (await publicRoot(client, '/harga'))!
    assert.include(before, 'Rp60.000')
    assert.include(before, 'href="/keamanan"')

    await setGlobalSetting('prices.teacher', { sd_mi: 75_000 })
    await setGlobalSetting('prices.add_on', 45_000)
    await setGlobalSetting('site.menus', {
      product: [{ group: 'see_all', links: ['features'] }],
      resources: [],
      company: [{ group: 'need_help', links: ['help'] }],
      footer: [{ group: 'product', links: ['features', 'pricing'] }],
    })
    // The next test truncates the values; forget them here so no cached value outlives it.
    const root = await publicRoot(client, '/harga').finally(() => settings.clearCache())
    assert.isNotNull(root)
    assert.include(root!, 'Rp75.000')
    assert.notInclude(root!, 'Rp60.000')
    assert.include(root!, 'Rp45.000')
    assert.notInclude(root!, 'href="/keamanan"')
    assert.notInclude(root!, 'href="/untuk-guru"')
  })

  test('the Game kelas trial length comes from its setting (D-651)', async ({ client, assert }) => {
    await setGlobalSetting('trial.game_kelas_teacher_days', 10)
    try {
      for (const [path, text] of [
        ['/harga', 'Guru boleh mencoba Game kelas selama 10 hari'],
        ['/harga/hitung', 'Guru boleh mencoba Game kelas selama 10 hari'],
        ['/untuk-guru', 'guru boleh mencobanya selama 10 hari'],
      ] as const) {
        const root = (await publicRoot(client, path))!
        assert.include(root, text, path)
        assert.notInclude(root, '{game_kelas_days}', path)
      }
    } finally {
      // The next test truncates the values; forget them here so no cached value outlives it.
      settings.clearCache()
    }
  })

  test('Bantuan links back into the app', async ({ client, assert }) => {
    const root = (await publicRoot(client, '/bantuan'))!
    assert.include(root, 'href="http://app.sigrak.test/lupa-kata-sandi"')
    assert.include(root, 'href="http://app.sigrak.test/minta-bantuan"')
    assert.include(root, 'href="https://status.sigrak.test"')
  })

  test('the call to action follows the early-access switch', async ({ client, assert }) => {
    await setFeatureTarget('features.early_access', 'global', true)
    const on = await publicRoot(client, '/')
    assert.include(on!, 'Daftar akses awal')
    assert.include(on!, 'SIGRAK sedang dibuka untuk akses awal')
    assert.include(on!, 'href="http://app.sigrak.test/daftar"')

    await setFeatureTarget('features.early_access', 'global', false)
    const off = await publicRoot(client, '/')
    assert.include(off!, 'Coba gratis')
    assert.notInclude(off!, 'SIGRAK sedang dibuka untuk akses awal')
  })

  test('an unknown Kabar is a server-rendered 404 inside the site', async ({ client, assert }) => {
    const response = await visitPublic(client, '/kabar/tidak-ada')
    response.assertStatus(404)
    const root = ssrRoot(response.text())
    assert.include(root!, 'Halaman ini tidak ada')
    assert.include(response.text(), 'noindex, nofollow')
  })

  test('Inertia visits between public pages get JSON with the site props', async ({
    client,
    assert,
  }) => {
    const response = await visitPublic(client, '/harga').withInertia()
    response.assertStatus(200)
    const props = response.inertiaProps as { site: { signUpUrl: string; earlyAccess: boolean } }
    assert.equal(props.site.signUpUrl, 'http://app.sigrak.test/daftar')
    assert.isBoolean(props.site.earlyAccess)
  })
})

test.group('SSR: sign-in pages', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  for (const [path, text] of [
    ['/masuk', 'Masuk dengan email atau nama pengguna dan kata sandi akun SIGRAK Anda.'],
    ['/daftar', 'Daftar'],
    ['/lupa-kata-sandi', 'Lupa kata sandi'],
  ] as const) {
    test(`app. ${path} is rendered on the server and not indexed`, async ({ client, assert }) => {
      const response = await client.get(path).header('host', hosts.app).redirects(0)
      response.assertStatus(200)
      const root = ssrRoot(response.text())
      assert.isNotNull(root, `${path} is server-rendered`)
      assert.include(root!, text)
      assert.include(response.text(), 'noindex, nofollow')
    })
  }

  test('the console and exam sign-in pages are rendered on the server too', async ({
    client,
    assert,
  }) => {
    const staffPage = await client.get('/masuk').header('host', hosts.admin)
    const staff = ssrRoot(staffPage.text())
    assert.include(staff!, 'Masuk ke konsol')
    const examPage = await client.get('/masuk').header('host', hosts.exam)
    const exam = ssrRoot(examPage.text())
    assert.include(exam!, 'Masuk ujian')
  })

  test('signed-in app pages stay client-rendered', async ({ client, assert }) => {
    const school = await createSchool('SD Negeri SSR')
    const teacher = await createTeacher(school)
    const session = await signIn(client, 'app', teacher.email)
    const response = await client
      .get('/kalender')
      .header('host', hosts.app)
      .withCookie(cookieOf(session).name, session.sessionId)
    response.assertStatus(200)
    assert.isNull(ssrRoot(response.text()))
    assert.include(response.text(), '<script data-page="app" type="application/json">')
  })
})

test.group('SSR: no session data leaks', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(() => limiter.clear(['memory']))

  test('a signed-in visitor never shows up in a guest page or on the public site', async ({
    client,
    assert,
  }) => {
    const school = await createSchool('SD Negeri Rahasia')
    const teacher = await createTeacher(school)
    await User.query().where('id', teacher.id).update({ name: 'Ibu Nama Rahasia' })
    const session = await signIn(client, 'app', teacher.email)
    const cookie = cookieOf(session)

    // The teacher's own pages carry their name (client-rendered).
    const own = await client
      .get('/kalender')
      .header('host', hosts.app)
      .withCookie(cookie.name, session.sessionId)
    assert.include(own.text(), 'Ibu Nama Rahasia')

    // A guest right after: the server render shares no state between requests.
    const login = await client.get('/masuk').header('host', hosts.app).redirects(0)
    assert.notInclude(login.text(), 'Ibu Nama Rahasia')
    assert.notInclude(login.text(), teacher.email)
    assert.include(login.text(), '"viewer":null')

    // The public site ignores the app's cookie: no session, no name, no cookie set.
    const home = await client
      .get('/')
      .header('host', 'sigrak.test')
      .withCookie(cookie.name, session.sessionId)
    assert.notInclude(home.text(), 'Ibu Nama Rahasia')
    assert.notInclude(home.text(), teacher.email)
    assert.include(home.text(), '"viewer":null')
    assert.isUndefined(home.header('set-cookie'))
  })
})
