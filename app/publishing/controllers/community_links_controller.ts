import type { HttpContext } from '@adonisjs/core/http'
import type StaffUser from '#models/staff_user'
import { currentStaff, StaffForbiddenException } from '#staff/access'
import { backWithFieldError } from '#accounts/http'
import { regionsById } from '#publishing/views'
import { TARGET_ROLES } from '#publishing/announcement_rules'
import {
  communityLinkRegions,
  deleteCommunityLink,
  listCommunityLinks,
  saveCommunityLink,
  WHATSAPP_GROUP_URL,
  type CommunityLinkInput,
} from '#publishing/community_links'
import { canUseEarlyAccess } from '#early_access/access'
import { mayUseRegion, scopeRegion, searchScopeRegions } from '#early_access/places'
import { communityLinkValidator } from '#validators/community_links'
import { regionSearchValidator } from '#validators/early_access'

const PAGE = '/pengaturan/tautan-komunitas'

/**
 * Konsol › Pengaturan › Tautan komunitas (D-502, D-504): the flexible
 * list of SIGRAK community links, with `community_links.manage`.
 * Owner and Admin add, change and remove every link; a Koordinator
 * wilayah sees and manages only WhatsApp group links limited to a
 * region inside their scope (others are not found). Every change is
 * logged (app/publishing/community_links.ts).
 */
export default class CommunityLinksController {
  async index(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const rows = await listCommunityLinks(staff)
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
      // Region-bound staff: WhatsApp groups of their regions only (D-504).
      scoped: communityLinkRegions(staff) !== null,
    })
  }

  async store(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const input = await this.#input(ctx, staff)
    if ('problem' in input) return this.#back(ctx, input.field, input.problem)
    await saveCommunityLink(staff, null, input)
    ctx.session.flash('success', ctx.i18n.t('early_access.community.created'))
    return ctx.response.redirect().toPath(PAGE)
  }

  async update(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const input = await this.#input(ctx, staff)
    if ('problem' in input) return this.#back(ctx, input.field, input.problem)
    const changed = await saveCommunityLink(staff, Number(ctx.params.link), input)
    ctx.session.flash(
      'success',
      ctx.i18n.t(changed ? 'early_access.community.saved' : 'early_access.community.unchanged')
    )
    return ctx.response.redirect().toPath(PAGE)
  }

  async destroy(ctx: HttpContext) {
    const staff = await authorize(ctx)
    await deleteCommunityLink(staff, Number(ctx.params.link))
    ctx.session.flash('success', ctx.i18n.t('early_access.community.deleted'))
    return ctx.response.redirect().toPath(PAGE)
  }

  /** Regions for the picker (JSON): every region, or those inside a coordinator's scope. */
  async regions(ctx: HttpContext) {
    const staff = await authorize(ctx)
    const { q } = await ctx.request.validateUsing(regionSearchValidator, {
      data: ctx.request.qs(),
    })
    return ctx.response.json({ regions: await searchScopeRegions(q, communityLinkRegions(staff)) })
  }

  /**
   * The validated form, or the field and message key of the first
   * problem: an unknown region; for region-bound staff (D-504) a missing
   * region or one outside their scope, and a URL that is not a WhatsApp
   * group link.
   */
  async #input(
    ctx: HttpContext,
    staff: StaffUser
  ): Promise<CommunityLinkInput | { field: string; problem: string }> {
    const data = await ctx.request.validateUsing(communityLinkValidator)
    const regionId = data.region_id ? await scopeRegion(data.region_id) : null
    if (data.region_id && regionId === null) {
      return { field: 'region_id', problem: 'region_unknown' }
    }
    if (communityLinkRegions(staff) !== null) {
      if (regionId === null) return { field: 'region_id', problem: 'region_required' }
      if (!(await mayUseRegion(staff, 'community_links.manage', regionId))) {
        return { field: 'region_id', problem: 'region_outside' }
      }
      if (!WHATSAPP_GROUP_URL.test(data.url)) {
        return { field: 'url', problem: 'whatsapp_group_only' }
      }
    }
    return {
      label: data.label,
      url: data.url,
      audienceRoles: data.audience_roles ?? [],
      regionId,
      sortOrder: data.sort_order ?? 0,
      active: data.active === 'on',
    }
  }

  #back(ctx: HttpContext, field: string, problem: string) {
    return backWithFieldError(ctx, PAGE, field, ctx.i18n.t(`early_access.community.${problem}`))
  }
}

/**
 * The signed-in staff member when they may manage some community links:
 * `community_links.manage` with every region or at least one region
 * (a school-list-only scope reaches none, 403).
 */
async function authorize(ctx: HttpContext) {
  const staff = await currentStaff(ctx)
  if (!canUseEarlyAccess(staff, 'community_links.manage')) throw new StaffForbiddenException()
  return staff
}
