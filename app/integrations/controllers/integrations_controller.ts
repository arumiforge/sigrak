import type { HttpContext } from '@adonisjs/core/http'
import type StaffUser from '#models/staff_user'
import type { ChangeInput } from '#configuration/changes'
import { draftChange } from '#controllers/staff/setting_changes_controller'
import { authorizeStaff, staffCan } from '#staff/access'
import { mailChanges, presentMail, sendTestMail } from '../mail.js'
import {
  CHATBOT_MAX_KEYS,
  chatbotKeyAdded,
  chatbotKeyRemoved,
  chatbotProviderChanges,
  presentChatbot,
} from '../chatbot.js'
import { presentStorage, storageChanges } from '../storage.js'
import { presentTurnstile, turnstileChanges } from '../turnstile.js'
import {
  presentTeamKeys,
  TEAM_KEYS_PER_PROVIDER,
  teamKeyAdded,
  teamKeyRemoved,
  testTeamKey,
} from '../ai_models.js'
import { clearIntegrationChanges, INTEGRATION_KEYS, type IntegrationKey } from '../store.js'
import {
  chatbotKeyValidator,
  chatbotProviderValidator,
  mailSettingsValidator,
  storageSettingsValidator,
  teamKeyValidator,
  turnstileSettingsValidator,
} from '../validators.js'

const PAGE = '/pengaturan/integrasi'

/**
 * Konsol: Pengaturan → Integrasi (R2-03, D-431, F-005). Mail SMTP, the
 * chatbot provider, storage, Tim SIGRAK's AI test keys (several per
 * provider, D-482) and Cloudflare Turnstile (D-502). Anyone with `integrations.view` sees the values
 * (secrets only by their last four characters); only
 * `integrations.manage` (the owner and admin, D-482) changes them and
 * tests a key. A change goes through Ringkasan perubahan (RS-73 part
 * c): applied with Pemilik's code, or waiting for Pemilik's approval;
 * the change flow logs it, a secret only as replaced or cleared.
 */
export default class IntegrationsController {
  async show(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.view')
    return ctx.inertia.render('console/integrations', {
      mail: await presentMail(),
      chatbot: await presentChatbot(),
      chatbotMaxKeys: CHATBOT_MAX_KEYS,
      storage: await presentStorage(),
      teamKeys: await presentTeamKeys(),
      teamKeysMax: TEAM_KEYS_PER_PROVIDER,
      turnstile: await presentTurnstile(),
      staffEmail: staff.email,
      can: { manage: staffCan(staff, 'integrations.manage') },
    })
  }

  async updateMail(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const input = await ctx.request.validateUsing(mailSettingsValidator)
    const inputs = await mailChanges({
      host: input.host,
      port: input.port,
      security: input.security,
      username: input.username,
      password: input.password,
      fromAddress: input.from_address,
      fromName: input.from_name,
    })
    return this.#draft(ctx, staff, inputs)
  }

  async testMail(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const result = await sendTestMail(staff)
    if (result.ok) {
      ctx.session.flash(
        'success',
        ctx.i18n.t(
          result.source === 'none'
            ? 'integrations.mail.test_rendered'
            : 'integrations.mail.test_sent',
          { email: staff.email }
        )
      )
    } else {
      ctx.session.flash(
        'error',
        ctx.i18n.t('integrations.mail.test_not_sent', { reason: result.reason })
      )
    }
    return ctx.response.redirect().toPath(PAGE)
  }

  async updateChatbot(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const input = await ctx.request.validateUsing(chatbotProviderValidator)
    const inputs = await chatbotProviderChanges({
      baseUrl: input.base_url,
      model: input.model,
    })
    return this.#draft(ctx, staff, inputs)
  }

  async addChatbotKey(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const input = await ctx.request.validateUsing(chatbotKeyValidator)
    const added = await chatbotKeyAdded(input)
    if (added.outcome !== 'added') {
      ctx.session.flash(
        'error',
        ctx.i18n.t(`integrations.chatbot.key_${added.outcome}`, { max: CHATBOT_MAX_KEYS })
      )
      return ctx.response.redirect().toPath(PAGE)
    }
    return this.#draft(ctx, staff, added.inputs)
  }

  async removeChatbotKey(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    return this.#draft(ctx, staff, await chatbotKeyRemoved(ctx.params.key))
  }

  async updateStorage(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const input = await ctx.request.validateUsing(storageSettingsValidator)
    const inputs = await storageChanges({
      endpoint: input.endpoint,
      region: input.region,
      bucket: input.bucket,
      accessKeyId: input.access_key_id,
      secretAccessKey: input.secret_access_key,
    })
    return this.#draft(ctx, staff, inputs)
  }

  /** Turnstile on public forms and sign-in (D-502); env wins when set. */
  async updateTurnstile(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const input = await ctx.request.validateUsing(turnstileSettingsValidator)
    const inputs = await turnstileChanges({
      enabled: input.enabled === 'on',
      siteKey: input.site_key,
      secretKey: input.secret_key ?? null,
    })
    return this.#draft(ctx, staff, inputs)
  }

  async addTeamKey(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const input = await ctx.request.validateUsing(teamKeyValidator)
    const added = await teamKeyAdded({
      provider: input.provider,
      label: input.label,
      secret: input.secret,
      baseUrl: input.base_url ?? null,
    })
    if (added.outcome !== 'added') {
      ctx.session.flash(
        'error',
        ctx.i18n.t(`integrations.team_key.key_${added.outcome}`, { max: TEAM_KEYS_PER_PROVIDER })
      )
      return ctx.response.redirect().toPath(PAGE)
    }
    return this.#draft(ctx, staff, added.inputs)
  }

  async removeTeamKey(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    return this.#draft(ctx, staff, await teamKeyRemoved(ctx.params.key))
  }

  async testTeamKey(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const result = await testTeamKey(staff, ctx.params.key)
    if (!result) ctx.response.abort('Unknown key', 404)
    else if (result.ok) {
      ctx.session.flash(
        'success',
        ctx.i18n.t('integrations.team_key.test_ok', {
          model: result.model,
          seconds: (result.latencyMs / 1000).toLocaleString('id-ID', { maximumFractionDigits: 1 }),
        })
      )
    } else {
      ctx.session.flash(
        'error',
        result.reason === 'not_testable'
          ? ctx.i18n.t('integrations.team_key.not_testable')
          : ctx.i18n.t('integrations.team_key.test_failed', {
              reason: ctx.i18n.t(`integrations.models.test_reasons.${result.reason}`),
            })
      )
    }
    return ctx.response.redirect().toPath(PAGE)
  }

  async clear(ctx: HttpContext) {
    const staff = await authorizeStaff(ctx, 'integrations.manage')
    const key = ctx.params.integration as IntegrationKey
    if (!INTEGRATION_KEYS.includes(key)) ctx.response.abort('Unknown integration', 404)
    return this.#draft(ctx, staff, await clearIntegrationChanges(key))
  }

  /** Opens the Ringkasan for the change; nothing to change goes back with a note. */
  #draft(ctx: HttpContext, staff: StaffUser, inputs: ChangeInput[]) {
    if (inputs.length === 0) {
      ctx.session.flash('success', ctx.i18n.t('integrations.unchanged'))
      return ctx.response.redirect().toPath(PAGE)
    }
    return draftChange(ctx, staff, inputs, PAGE)
  }
}
