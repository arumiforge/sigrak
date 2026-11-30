import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import limiter from '@adonisjs/limiter/services/main'
import User from '#models/user'
import { hosts } from '#config/hosts'
import { createSchool, createTeacher } from '#tests/helpers'
import { cookieOf, signIn } from '#tests/accounts'
import { visitPublic } from '#tests/publishing'
import AppSetting from '#models/app_setting'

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
    assert.include(html, '<meta name="robots" content="index, follow"')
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

  test('the call to action follows the early-access switch', async ({ client, assert }) => {
    await AppSetting.updateOrCreate({ key: 'early_access.enabled' }, { value: true })
    const on = await publicRoot(client, '/')
    assert.include(on!, 'Daftar akses awal')
    assert.include(on!, 'SIGRAK sedang dibuka untuk akses awal')
    assert.include(on!, 'href="http://app.sigrak.test/daftar"')

    await AppSetting.updateOrCreate({ key: 'early_access.enabled' }, { value: false })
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
    ['/masuk', 'Masuk dengan email dan kata sandi akun SIGRAK Anda.'],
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
