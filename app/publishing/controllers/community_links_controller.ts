import type { HttpContext } from '@adonisjs/core/http'
import { authorizeStaff, staffCan } from '#staff/access'
import { backWithFieldError } from '#accounts/http'
import { regionsById } from '#publishing/views'
import { TARGET_ROLES } from '#publishing/announcement_rules'
import {
  deleteCommunityLink,
  listCommunityLinks,
  saveCommunityLink,
  type CommunityLinkInput,
} from '#publishing/community_links'
import { scopeRegion, searchScopeRegions } from '#early_access/places'
import { communityLinkValidator } from '#validators/community_links'
import { regionSearchValidator } from '#validators/early_access'

const PAGE = '/pengaturan/tautan-komunitas'

/**
 * Konsol › Pengaturan › Tautan komunitas (D-502): the flexible list of
 * SIGRAK community links. `settings.view` sees it; `settings.manage`
 * (owner, admin) adds, changes and removes links. Every change is
 * logged (app/publishing/community_links.ts).
 */
export default class CommunityLinksController {
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.view')
    const rows = await listCommunityLinks()
    const regions = await regionsById(
      rows.flatMap((row) => (row.regionId === null ? [] : [row.regionId]))
    )
    return ctx.inertia.render('console/community_links', {
      roles: [...TARGET_ROLES],
      links: rows.map((row) => ({
        id: row.id,
        label: row.label,
        url: row.url,
        audienceRoles: row.audienceRoles,
        region: row.regionId === null ? null : (regions.get(Number(row.regionId)) ?? null),
        sortOrder: row.sortOrder,
        active: row.active,
      })),
      can: { manage: staffCan(staff, 'settings.manage') },
    })
  }

  async store(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const input = await this.#input(ctx)
    if (!input) return this.#badRegion(ctx)
    await saveCommunityLink(staff, null, input)
    ctx.session.flash('success', ctx.i18n.t('early_access.community.created'))
    return ctx.response.redirect().toPath(PAGE)
  }

  async update(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    const input = await this.#input(ctx)
    if (!input) return this.#badRegion(ctx)
    const changed = await saveCommunityLink(staff, Number(ctx.params.link), input)
    ctx.session.flash(
      'success',
      ctx.i18n.t(changed ? 'early_access.community.saved' : 'early_access.community.unchanged')
    )
    return ctx.response.redirect().toPath(PAGE)
  }

  async destroy(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'settings.manage')
    await deleteCommunityLink(staff, Number(ctx.params.link))
    ctx.session.flash('success', ctx.i18n.t('early_access.community.deleted'))
    return ctx.response.redirect().toPath(PAGE)
  }

  /** Regions for the picker (JSON); every region, as settings are not area-bound. */
  async regions(ctx: HttpContext) {
    await authorizeStaff(ctx, 'settings.manage')
    const { q } = await ctx.request.validateUsing(regionSearchValidator, {
      data: ctx.request.qs(),
    })
    return ctx.response.json({ regions: await searchScopeRegions(q, null) })
  }

  /** The validated form, or null when the region is not a province, kabupaten/kota or kecamatan. */
  async #input(ctx: HttpContext): Promise<CommunityLinkInput | null> {
    const data = await ctx.request.validateUsing(communityLinkValidator)
    const regionId = data.region_id ? await scopeRegion(data.region_id) : null
    if (data.region_id && regionId === null) return null
    return {
      label: data.label,
      url: data.url,
      audienceRoles: data.audience_roles ?? [],
      regionId,
      sortOrder: data.sort_order ?? 0,
      active: data.active === 'on',
    }
  }

  #badRegion(ctx: HttpContext) {
    return backWithFieldError(
      ctx,
      PAGE,
      'region_id',
      ctx.i18n.t('early_access.community.region_unknown')
    )
  }
}
