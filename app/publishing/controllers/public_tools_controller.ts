import type { HttpContext } from '@adonisjs/core/http'
import { publicHost } from '#config/hosts'
import { Turnstile, TURNSTILE_FIELD } from '#services/turnstile'
import { LEGAL_PATHS } from '#publishing/legal'
import { publicHeaders, siteProps } from '../site.js'
import {
  CONTACT_LIMITS,
  CONTACT_ROLES,
  CONTACT_TOPICS,
  allowForAddress,
  allowFromIp,
  readContactForm,
  saveContactMessage,
  type ContactField,
  type ContactTopic,
} from '../contact.js'

/** The honeypot field: hidden from people, filled only by simple bots. */
export const HONEYPOT_FIELD = 'website'

type FormErrors = Partial<Record<ContactField | 'turnstile', string>>

/** What the contact page needs to draw its form (and what a no-script post sends back). */
type ContactPageProps = {
  topic: ContactTopic | null
  values?: Record<string, string>
  errors?: FormErrors
  formError?: string | null
  sent?: boolean
}

/**
 * sigrak.com tools (UX-12c, D-503): the contact form (`/kontak`), the
 * interactive demo on sample data (`/demo`) and the price calculator
 * (`/harga/hitung`). Like every public page: rendered on the server, no
 * session, no cookie (D-435).
 *
 * The contact form posts here without a session, so there is no CSRF
 * token. Instead: a browser's Origin (or Sec-Fetch-Site) must be this
 * site, the page sends JSON (a cross-site page cannot send JSON without
 * a CORS preflight, which this host never grants), Turnstile when it is
 * on, a loose per-IP flood brake and a per-address limit. Without
 * JavaScript the browser posts the form itself; the page then comes
 * back with the errors or the "sent" state (no redirect, nothing to
 * remember between requests).
 */
export default class PublicToolsController {
  async contact(ctx: HttpContext) {
    const requested = String(ctx.request.qs().topik ?? '')
    const topic = (CONTACT_TOPICS as readonly string[]).includes(requested)
      ? (requested as ContactTopic)
      : null
    return this.#contactPage(ctx, { topic })
  }

  async sendContact(ctx: HttpContext) {
    const { request, response } = ctx
    const wantsJson = request.is(['json']) === 'json'
    const t = (key: string, values?: Record<string, unknown>) => ctx.i18n.t(key, values)
    response.header('Cache-Control', 'no-store')

    if (!this.#sameSite(ctx)) {
      return this.#refuse(ctx, wantsJson, 403, t('marketing_tools.contact.form_errors.origin'))
    }

    const raw = request.only([
      'name',
      'role',
      'school',
      'contact',
      'topic',
      'message',
      HONEYPOT_FIELD,
      TURNSTILE_FIELD,
    ]) as Record<string, unknown>

    const fromIp = await allowFromIp(request.ip())
    if (!fromIp.allowed) {
      return this.#refuse(
        ctx,
        wantsJson,
        429,
        t('marketing_tools.contact.form_errors.busy', { minutes: fromIp.minutes }),
        raw
      )
    }

    // A filled honeypot is a bot: it is told "sent", and nothing is stored.
    if (typeof raw[HONEYPOT_FIELD] === 'string' && raw[HONEYPOT_FIELD] !== '') {
      return this.#sent(ctx, wantsJson)
    }

    const outcome = await Turnstile.verify(raw[TURNSTILE_FIELD], request.ip(), [publicHost])
    if (outcome !== 'passed') {
      const message = t(
        outcome === 'unavailable' ? 'common.turnstile.unavailable' : 'common.turnstile.failed'
      )
      return this.#invalid(ctx, wantsJson, { turnstile: message }, raw)
    }

    const form = readContactForm(raw)
    if (!form.ok) {
      const errors: FormErrors = {}
      for (const [field, problem] of Object.entries(form.errors)) {
        errors[field as ContactField] = t(`marketing_tools.contact.errors.${field}_${problem}`, {
          min: field === 'name' ? CONTACT_LIMITS.nameMin : CONTACT_LIMITS.messageMin,
          max:
            field === 'name'
              ? CONTACT_LIMITS.nameMax
              : field === 'school'
                ? CONTACT_LIMITS.schoolMax
                : field === 'contact'
                  ? CONTACT_LIMITS.contactMax
                  : CONTACT_LIMITS.messageMax,
        })
      }
      return this.#invalid(ctx, wantsJson, errors, raw)
    }

    const address = form.value.email ?? form.value.whatsapp!
    const forAddress = await allowForAddress(address)
    if (!forAddress.allowed) {
      return this.#refuse(
        ctx,
        wantsJson,
        429,
        t('marketing_tools.contact.form_errors.address_limit', {
          requests: forAddress.requests,
          minutes: forAddress.minutes,
        }),
        raw
      )
    }

    await saveContactMessage(form.value)
    return this.#sent(ctx, wantsJson)
  }

  async demo(ctx: HttpContext) {
    await publicHeaders(ctx)
    return ctx.inertia.render('public/demo', { site: await siteProps() } as never)
  }

  async pricingCalculator(ctx: HttpContext) {
    await publicHeaders(ctx)
    return ctx.inertia.render('public/pricing_calculator', { site: await siteProps() } as never)
  }

  /**
   * A browser always sends Origin on a POST (and Sec-Fetch-Site in
   * current browsers); both must say this site. A client that sends
   * neither (curl) still meets Turnstile and the limits.
   */
  #sameSite(ctx: HttpContext) {
    const fetchSite = ctx.request.header('sec-fetch-site')
    if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'none') return false
    const origin = ctx.request.header('origin')
    if (!origin) return true
    try {
      return new URL(origin).hostname.toLowerCase() === publicHost
    } catch {
      return false
    }
  }

  async #sent(ctx: HttpContext, wantsJson: boolean) {
    if (wantsJson) return ctx.response.status(201).json({ status: 'sent' })
    return this.#contactPage(ctx, { topic: null, sent: true }, false)
  }

  async #invalid(
    ctx: HttpContext,
    wantsJson: boolean,
    errors: FormErrors,
    raw: Record<string, unknown>
  ) {
    if (wantsJson) return ctx.response.status(422).json({ errors })
    ctx.response.status(422)
    return this.#contactPage(ctx, { topic: null, values: this.#echo(raw), errors }, false)
  }

  async #refuse(
    ctx: HttpContext,
    wantsJson: boolean,
    status: number,
    message: string,
    raw: Record<string, unknown> = {}
  ) {
    if (wantsJson) return ctx.response.status(status).json({ error: message })
    ctx.response.status(status)
    return this.#contactPage(
      ctx,
      { topic: null, values: this.#echo(raw), formError: message },
      false
    )
  }

  /** What was typed, back into the no-script form (never the Turnstile token or the honeypot). */
  #echo(raw: Record<string, unknown>) {
    const values: Record<string, string> = {}
    for (const field of ['name', 'role', 'school', 'contact', 'topic', 'message']) {
      const value = raw[field]
      if (typeof value === 'string') values[field] = value.slice(0, CONTACT_LIMITS.messageMax)
    }
    return values
  }

  async #contactPage(ctx: HttpContext, props: ContactPageProps, cache = true) {
    await publicHeaders(ctx, { cache })
    return ctx.inertia.render('public/contact', {
      site: await siteProps(),
      turnstile: await Turnstile.widget(),
      privacyPath: LEGAL_PATHS.privacy,
      roles: CONTACT_ROLES,
      topics: CONTACT_TOPICS,
      limits: CONTACT_LIMITS,
      topic: props.topic,
      values: props.values ?? null,
      fieldErrors: props.errors ?? null,
      formError: props.formError ?? null,
      sent: props.sent ?? false,
    } as never)
  }
}
