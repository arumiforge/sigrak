import { readFileSync } from 'node:fs'
import { test } from '@japa/runner'
import app from '@adonisjs/core/services/app'
import { SSR_PAGE_FOLDERS, rendersOnServer } from '#config/inertia'

/**
 * The pages config/inertia.ts renders on the server must be exactly the
 * pages inertia/ssr.tsx bundles (D-503): a folder missing from the
 * bundle would fail to render, an extra one would drag signed-in code
 * into the SSR bundle.
 */
test.group('SSR page folders', () => {
  test('the server config and the SSR bundle name the same folders', ({ assert }) => {
    const entry = readFileSync(app.makePath('inertia/ssr.tsx'), 'utf8')
    const globbed = [...entry.matchAll(/'\.\/pages\/([a-z_]+)\/\*\*\/\*\.tsx'/g)].map(
      (match) => `${match[1]}/`
    )
    assert.sameMembers(globbed, [...SSR_PAGE_FOLDERS])
  })

  test('public, sign-in and error pages render on the server; app pages do not', ({ assert }) => {
    assert.isTrue(rendersOnServer('public/home'))
    assert.isTrue(rendersOnServer('auth/login'))
    assert.isTrue(rendersOnServer('errors/error'))
    assert.isFalse(rendersOnServer('accounts/account'))
    assert.isFalse(rendersOnServer('console/home'))
    assert.isFalse(rendersOnServer('exam/home'))
  })

  test('heavy client-only libraries stay out of the SSR entry and its layouts', ({ assert }) => {
    for (const file of ['inertia/ssr.tsx', 'inertia/layouts/guest_layouts.ts']) {
      const code = readFileSync(app.makePath(file), 'utf8')
      for (const library of ['cobe', 'three', 'maplibre-gl', 'echarts', 'app_layout']) {
        assert.notInclude(code, library, `${file} must not import ${library}`)
      }
    }
  })
})
