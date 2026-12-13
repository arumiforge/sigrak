import { test } from '@japa/runner'
import { registry } from '#configuration/registry'
import { defaultOf } from '#configuration/types'
import { ADD_ON_CODES, SITE_LINK_KEYS } from '#configuration/registry/business'

/**
 * `site.menus` (RS-73): the setting names links by their copy key and
 * site_links.ts turns it into links. Every key the setting may hold has
 * a link, and the default reproduces the navbar and footer of
 * sitemap.md. The inertia/ modules are loaded at run time.
 */
type SiteLink = { key: string; route: string; href: string; label: string }
type Group = { label: string; links: SiteLink[] }
const links = (await import(`../../inertia/${'components/marketing/site_links.ts'}`)) as {
  allSiteLinks: () => SiteLink[]
  linkByKey: (key: string) => SiteLink | undefined
  navMenus: (menus: unknown) => { label: string; groups: Group[] }[]
  footerGroups: (menus: unknown) => Group[]
}

const hrefs = (groups: Group[]) => groups.map((group) => group.links.map((entry) => entry.href))

test.group('Public site | menus setting', () => {
  test('every link key of the setting has exactly one link, and back', ({ assert }) => {
    for (const key of SITE_LINK_KEYS) {
      assert.isDefined(links.linkByKey(key), key)
    }
    assert.sameMembers(
      links.allSiteLinks().map((entry) => entry.key),
      [...SITE_LINK_KEYS]
    )
  })

  test('the default menus are the navbar and footer of sitemap.md', ({ assert }) => {
    const menus = defaultOf(registry.get('site.menus'))
    const nav = links.navMenus(menus)
    assert.deepEqual(
      nav.map((menu) => menu.label),
      ['marketing.nav.product', 'marketing.nav.resources', 'marketing.nav.company']
    )
    assert.deepEqual(hrefs(nav[0].groups), [
      ['/untuk-guru', '/untuk-kepala-sekolah', '/untuk-operator', '/untuk-pengawas'],
      ['/sd', '/madrasah'],
      ['/fitur', '/demo'],
    ])
    assert.equal(nav[0].groups[0].label, 'marketing.nav.for_whom')
    const footer = links.footerGroups(menus)
    assert.deepEqual(
      footer.map((group) => group.label),
      [
        'marketing.footer.product',
        'marketing.footer.resources',
        'marketing.footer.company',
        'marketing.footer.trust',
      ]
    )
    assert.lengthOf(footer[0].links, 10)
  })

  test('a changed value reorders and regroups the links', ({ assert }) => {
    const nav = links.navMenus({
      product: [{ group: 'levels', links: ['level_madrasah', 'level_sd'] }],
      resources: [],
      company: [],
      footer: [],
    })
    assert.deepEqual(hrefs(nav[0].groups), [['/madrasah', '/sd']])
    assert.deepEqual(nav[1].groups, [])
  })

  test('the add-ons setting knows every add-on the copy has', ({ assert }) => {
    assert.deepEqual(defaultOf(registry.get('prices.add_ons')), [...ADD_ON_CODES])
  })
})
