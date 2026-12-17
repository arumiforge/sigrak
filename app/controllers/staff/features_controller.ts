import { Exception } from '@adonisjs/core/exceptions'
import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import {
  ChangeRefusedException,
  propose,
  type ChangeInput,
  type FeatureChangeInput,
  type FeatureTarget,
} from '#configuration/changes'
import {
  countScopeOf,
  draftChangesInArea,
  draftRows,
  draftRowsInArea,
  featureDetail,
  featureEvaluationsAt,
  featureList,
  featureNameOf,
  featureOfName,
  featureRights,
  liveCount,
  rowsWithChanges,
  searchRegions,
  searchSchools,
  siteView,
  storedRows,
} from '#configuration/features/console'
import { TARGET_KINDS, type FeatureEntry } from '#configuration/features/entries'
import { draftChange, refusalMessage } from '#controllers/staff/setting_changes_controller'
import { SITE_LINK_KEYS, SITE_SHIPPED_KEYS } from '#configuration/registry/business'
import { siteFlags, siteLinkRouteExists } from '#publishing/site'
import { authorizeStaff } from '#staff/access'
import {
  consoleContextOf,
  contextUsable,
  featureSourceView,
  subjectOf,
} from '#configuration/shared/console_context'

/**
 * Konsol › Sakelar fitur (RS-74 part b, D-577; admin-panel.md §11).
 * Reading needs `features.view`, a change `features.manage` (Pemilik
 * always). A change never writes here: target edits and the public-site
 * settings become a draft for the Ringkasan (`draftChange`), where
 * Pemilik confirms with a fresh code and other staff send it to
 * Pemilik. The emergency switch-off is the one exception: Pemilik's
 * code applies it at once; anyone else's is an urgent usulan.
 * `checkFeatureRight` decides who may change which target (D-576).
 */

const LIST_PATH = '/sakelar-fitur'
const MAX_TARGETS = 500

const targetSchema = vine.object({
  kind: vine.enum(TARGET_KINDS),
  ref: vine.string().trim().maxLength(40).optional(),
  regionId: vine.number().withoutDecimals().min(1).optional(),
  schoolId: vine.number().withoutDecimals().min(1).optional(),
})

const changeSchema = vine.object({
  target: targetSchema,
  state: vine.boolean().optional(),
  percent: vine.number().withoutDecimals().min(0).max(100).optional(),
  clear: vine.boolean().optional(),
  locked: vine.boolean().optional(),
  /** The target's version the page showed; a target changed since is refused. */
  baseVersion: vine.number().withoutDecimals().min(0).optional(),
})

const updateValidator = vine.compile(
  vine.object({
    changes: vine.array(changeSchema).minLength(1).maxLength(100),
  })
)

/**
 * The live count takes the page's change list (`changes`, applied over
 * the stored targets) or a whole target set (`targets`).
 */
const countValidator = vine.compile(
  vine.object({
    changes: vine.array(changeSchema).maxLength(MAX_TARGETS).optional(),
    targets: vine
      .array(
        vine.object({
          kind: vine.enum(TARGET_KINDS),
          ref: vine.string().trim().maxLength(40).nullable().optional(),
          state: vine.boolean().nullable().optional(),
          percent: vine.number().withoutDecimals().min(0).max(100).nullable().optional(),
          locked: vine.boolean().optional(),
        })
      )
      .maxLength(MAX_TARGETS)
      .optional(),
  })
)

const emergencyValidator = vine.compile(
  vine.object({
    code: vine.string().trim().maxLength(12).optional(),
    reason: vine.string().trim().maxLength(500).optional(),
  })
)

const searchValidator = vine.compile(
  vine.object({
    q: vine.string().trim().minLength(2).maxLength(80),
  })
)

const siteValidator = vine.compile(
  vine.object({
    shipped: vine.record(vine.boolean()).optional(),
    links: vine.record(vine.boolean()).optional(),
  })
)

type TargetBody = {
  kind: (typeof TARGET_KINDS)[number]
  ref?: string
  regionId?: number
  schoolId?: number
}

/** A target from the form (`ref` as in the page props, or the ids); null when it names none. */
function targetOf(body: TargetBody): FeatureTarget | null {
  const id = (value: number | string | undefined) => {
    const number = Number(value)
    return Number.isSafeInteger(number) && number > 0 ? number : null
  }
  switch (body.kind) {
    case 'global':
    case 'rollout':
      return { kind: body.kind }
    case 'plan':
    case 'level':
      return body.ref ? { kind: body.kind, ref: body.ref } : null
    case 'region': {
      const regionId = id(body.regionId ?? body.ref)
      return regionId ? { kind: 'region', regionId } : null
    }
    case 'school': {
      const schoolId = id(body.schoolId ?? body.ref)
      return schoolId ? { kind: 'school', schoolId } : null
    }
    default:
      return null
  }
}

export default class FeaturesController {
  /**
   * The list: every switch with its summary, and the public-site
   * settings. Each switch also carries its state for the console
   * context (`contextEnabled`) and where that comes from
   * (`contextSource`, RS-77 part b). A gone or empty scope (D-594) gets
   * the same props with no switches and no site rows.
   */
  async index(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.view')
    const usable = contextUsable(await consoleContextOf(ctx))
    const { features, siteWaiting } = usable
      ? await featureList(staff)
      : { features: [], siteWaiting: 0 }
    const rights = featureRights(staff)
    const atContext = await this.#atContext(ctx)
    const site = usable
      ? siteView(await siteFlags(), siteLinkRouteExists)
      : { shipped: [], links: [] }
    return ctx.inertia.render('console/features', {
      // `features` is the shared on/off prop of the menu.
      switches: features.map((item) => ({ ...item, ...atContext(item.key) })),
      site: { ...site, waiting: siteWaiting },
      can: { manage: rights.manage, owner: rights.owner, twoFactor: rights.twoFactor },
    })
  }

  /**
   * One switch: its targets, waiting usulan and the live count. A gone
   * or empty scope (D-594) goes back to the list, which shows the notice.
   */
  async show(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.view')
    if (!contextUsable(await consoleContextOf(ctx))) {
      return ctx.response.redirect().toPath(LIST_PATH)
    }
    const entry = this.#entry(ctx)
    const detail = await featureDetail(staff, entry)
    const rights = featureRights(staff, entry)
    const atContext = await this.#atContext(ctx)
    return ctx.inertia.render('console/feature', {
      ...detail,
      ...atContext(entry.key),
      can: {
        manage: rights.manage,
        owner: rights.owner,
        twoFactor: rights.twoFactor,
        allowedKinds: rights.allowedKinds,
      },
    })
  }

  /** Target edits: a draft for the Ringkasan, back to the detail page afterwards. */
  async update(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.manage')
    const entry = this.#entry(ctx)
    const returnTo = this.#path(entry)
    const { changes } = await ctx.request.validateUsing(updateValidator)
    const inputs: FeatureChangeInput[] = []
    for (const change of changes) {
      const target = targetOf(change.target)
      if (!target) {
        ctx.session.flash('error', ctx.i18n.t('configuration.refused.invalid_value'))
        return ctx.response.redirect().toPath(returnTo)
      }
      inputs.push({
        subject: 'feature',
        key: entry.key,
        target,
        ...(change.clear ? { clear: true } : {}),
        ...(change.state !== undefined ? { state: change.state } : {}),
        ...(change.percent !== undefined ? { percent: change.percent } : {}),
        ...(change.locked ? { locked: true } : {}),
        ...(change.baseVersion !== undefined ? { baseVersion: change.baseVersion } : {}),
      })
    }
    return draftChange(ctx, staff, inputs, returnTo)
  }

  /**
   * The live count `{ on, total }` of a draft target set (the whole set);
   * writes nothing. Staff whose `features.view` does not reach every
   * school get their area's count: only the schools in it, and only the
   * draft's region and school targets inside it (`countScopeOf`).
   */
  async count(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.view')
    const entry = this.#entry(ctx)
    const { changes, targets } = await ctx.request.validateUsing(countValidator)
    const scope = countScopeOf(staff)
    let rows
    if (targets) {
      const drafted = draftRows(entry, targets)
      rows = scope ? await draftRowsInArea(staff, scope, drafted) : drafted
    } else {
      const list = changes ?? []
      const kept = scope ? await draftChangesInArea(staff, scope, list) : list
      rows = rowsWithChanges(entry, await storedRows(entry), kept)
    }
    return ctx.response.json(await liveCount(entry, rows, scope))
  }

  /**
   * Matikan darurat: Global off with a lock. Pemilik's code applies it
   * at once; any other staff member's goes to Pemilik as urgent.
   */
  async emergency(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.manage')
    const entry = this.#entry(ctx)
    const returnTo = this.#path(entry)
    const { code, reason } = await ctx.request.validateUsing(emergencyValidator)
    const input: FeatureChangeInput = {
      subject: 'feature',
      key: entry.key,
      target: { kind: 'global' },
      state: false,
      locked: true,
    }
    const rights = featureRights(staff)
    try {
      const result = await propose(
        { kind: 'staff', staff },
        [input],
        rights.owner ? { code, reason } : { urgent: true, reason }
      )
      if (result.status === 'applied') {
        ctx.session.flash('success', ctx.i18n.t('configuration.flash.emergency_applied'))
      } else if (result.status === 'pending_owner') {
        ctx.session.flash('success', ctx.i18n.t('configuration.flash.emergency_sent'))
      } else {
        ctx.session.flash('error', ctx.i18n.t('configuration.flash.stale', { count: 1 }))
      }
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      // A code problem goes back to the code field (`errors.code`).
      if (error.reason.startsWith('code_')) {
        ctx.session.flash('inputErrorsBag', { code: [refusalMessage(ctx, error)] })
      } else {
        ctx.session.flash('error', refusalMessage(ctx, error))
      }
    }
    return ctx.response.redirect().toPath(returnTo)
  }

  /** Regions the staff member may target, by name (JSON). */
  async searchRegions(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.manage')
    const { q } = await ctx.request.validateUsing(searchValidator, { data: ctx.request.qs() })
    return ctx.response.json({ regions: await searchRegions(staff, q) })
  }

  /** Schools the staff member may target, by name or NPSN (JSON). */
  async searchSchools(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.manage')
    const { q } = await ctx.request.validateUsing(searchValidator, { data: ctx.request.qs() })
    return ctx.response.json({ schools: await searchSchools(staff, q) })
  }

  /**
   * `site.shipped` and `site.links` (D-577): the given keys over the
   * current maps, as a draft for the Ringkasan. An unknown key is
   * refused by the registry (`invalid_value`).
   */
  async updateSite(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'features.manage')
    const { shipped, links } = await ctx.request.validateUsing(siteValidator)
    const stored = await siteFlags()
    // Only the keys this release knows: a stored key a later release
    // dropped must not make every save fail `invalid_value`.
    const known = (flags: Record<string, boolean>, keys: readonly string[]) =>
      Object.fromEntries(Object.entries(flags).filter(([key]) => keys.includes(key)))
    const current = {
      shipped: known(stored.shipped, SITE_SHIPPED_KEYS),
      links: known(stored.links, SITE_LINK_KEYS),
    }
    const inputs: ChangeInput[] = []
    const changed = (now: Record<string, boolean>, given: Record<string, boolean>) =>
      Object.entries(given).some(([key, value]) => now[key] !== value)
    if (shipped && changed(current.shipped, shipped)) {
      inputs.push({
        key: 'site.shipped',
        target: { level: 'global' },
        value: { ...current.shipped, ...shipped },
      })
    }
    if (links && changed(current.links, links)) {
      inputs.push({
        key: 'site.links',
        target: { level: 'global' },
        value: { ...current.links, ...links },
      })
    }
    if (inputs.length === 0) {
      ctx.session.flash('error', ctx.i18n.t('configuration.refused.no_change'))
      return ctx.response.redirect().toPath(LIST_PATH)
    }
    return draftChange(ctx, staff, inputs, LIST_PATH)
  }

  /** Each switch's state and source for the request's console context; none outside `ok` (D-594). */
  async #atContext(ctx: HttpContext) {
    const context = await consoleContextOf(ctx)
    const evaluations: Awaited<ReturnType<typeof featureEvaluationsAt>> = contextUsable(context)
      ? await featureEvaluationsAt(subjectOf(context))
      : new Map()
    const t = (key: string, data?: Record<string, unknown>) =>
      ctx.i18n.t(key, data as Record<string, any>)
    return (key: string) => {
      const evaluation = evaluations.get(key)
      if (!evaluation) return { contextEnabled: null, contextSource: null }
      return {
        contextEnabled: evaluation.enabled,
        contextSource: featureSourceView(context, t, evaluation),
      }
    }
  }

  #entry(ctx: HttpContext): FeatureEntry {
    const entry = featureOfName(String(ctx.params.name ?? ''))
    if (!entry) throw new Exception('Not found', { status: 404, code: 'E_ROW_NOT_FOUND' })
    return entry
  }

  #path(entry: FeatureEntry) {
    return `${LIST_PATH}/${featureNameOf(entry.key)}`
  }
}
