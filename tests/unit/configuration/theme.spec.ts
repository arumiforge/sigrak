import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import { THEME_RADIUS } from '#configuration/registry/appearance'
import { themeCss } from '#configuration/shared/theme'
import { defaultOf } from '#configuration/types'

/**
 * The theme block in the page (D-574, D-575): only values that differ
 * from the default, every value checked again, nothing that could end
 * the style block.
 */

type Tokens = Parameters<typeof themeCss>[1]
const DEFAULTS = defaultOf(registry.get('theme.tokens')) as Tokens

function withTokens(change: (tokens: any) => void) {
  const tokens = structuredClone(DEFAULTS) as any
  change(tokens)
  return tokens
}

test.group('Configuration | theme block', () => {
  test('the default theme gives no block, whatever the letter case', ({ assert }) => {
    assert.equal(themeCss(DEFAULTS, DEFAULTS), '')
    const lower = withTokens((tokens) => {
      for (const mode of ['light', 'dark']) {
        for (const field of Object.keys(tokens[mode])) {
          tokens[mode][field] = tokens[mode][field].toLowerCase()
        }
      }
    })
    assert.equal(themeCss(lower, DEFAULTS), '')
    assert.equal(themeCss(null, DEFAULTS), '')
  })

  test('a changed light primary is written with its sidebar mirror', ({ assert }) => {
    const css = themeCss(
      withTokens((tokens) => (tokens.light.primary = '#123ABC')),
      DEFAULTS
    )
    assert.equal(css, 'html:root{--primary:#123abc;--sidebar-primary:#123abc}')
  })

  test('a changed dark colour goes to the media query and .dark', ({ assert }) => {
    const css = themeCss(
      withTokens((tokens) => (tokens.dark.muted_foreground = '#aabbcc')),
      DEFAULTS
    )
    assert.equal(
      css,
      '@media (prefers-color-scheme: dark){html:root:not(.light){--muted-foreground:#aabbcc}}' +
        'html:root.dark{--muted-foreground:#aabbcc}'
    )
  })

  test('a changed radius is written; a hostile radius or colour is left out', ({ assert }) => {
    assert.equal(
      themeCss(
        withTokens((tokens) => (tokens.radius = '12px')),
        DEFAULTS
      ),
      'html:root{--radius:12px}'
    )
    const hostile = withTokens((tokens) => {
      tokens.radius = '1rem}</style><script>alert(1)</script>'
      tokens.light.primary = 'red;}body{display:none'
      tokens.dark.ring = '#12345</style>'
    })
    assert.equal(themeCss(hostile, DEFAULTS), '')
  })

  test('the radius rule takes plain lengths only', ({ assert }) => {
    for (const good of ['0px', '0.625rem', '12px', '1rem', '2.5px']) {
      assert.isTrue(THEME_RADIUS.test(good), good)
    }
    for (const bad of ['', '1em', '-1px', '1 rem', '1rem;', 'calc(1px)', '1rem\n', '.5rem']) {
      assert.isFalse(THEME_RADIUS.test(bad), JSON.stringify(bad))
    }
    const entry = registry.get('theme.tokens')
    assert.isTrue(entry.allowed!(DEFAULTS as never))
    assert.isFalse(entry.allowed!(withTokens((tokens) => (tokens.radius = '1rem}')) as never))
  })
})
