import type { HttpContext } from '@adonisjs/core/http'
import { DateTime } from 'luxon'
import Announcement from '#models/announcement'
import Event from '#models/event'
import Story from '#models/story'
import type LegalDocument from '#models/legal_document'
import { publicCacheSeconds, publicHeaders, siteProps } from '../site.js'
import { visiblePublicly } from '../announcement_feed.js'
import {
  LEGAL_PATHS,
  currentVersion,
  publishedVersions,
  upcomingVersion,
  type LegalKey,
} from '../legal.js'
import { markdownToText, renderMarkdown } from '../markdown.js'
import { pageValidator } from '../validators.js'
import { sitemapXml } from '../search_engines.js'
import { areaUrl } from '#config/hosts'

const ZONE = 'Asia/Jakarta'
const PER_PAGE = 20

/** "25 November 2026" (letters and public pages write the date in full, D-472). */
export function longDate(value: DateTime) {
  return value.setZone(ZONE).setLocale('id').toFormat('d LLLL yyyy')
}

/** "08.00 WIB" (EYD: a period between hours and minutes). */
export function clockTime(value: DateTime) {
  return `${value.setZone(ZONE).toFormat('HH.mm')} WIB`
}

/**
 * sigrak.com (D-435): the product pages (Beranda, Fitur, Harga, the
 * role and level pages), the company and trust pages, Kabar, Acara,
 * Cerita Sekolah and the legal pages, as React pages rendered on
 * the server (D-503, inertia/pages/public). No session, no sign-in;
 * only published content inside its window.
 */
export default class PublicController {
  async home(ctx: HttpContext) {
    return this.#render(ctx, 'public/home', {})
  }

  async features(ctx: HttpContext) {
    return this.#render(ctx, 'public/features', {})
  }

  async pricing(ctx: HttpContext) {
    return this.#render(ctx, 'public/pricing', {})
  }

  async forTeachers(ctx: HttpContext) {
    return this.#render(ctx, 'public/for_teachers', {})
  }

  async forPrincipals(ctx: HttpContext) {
    return this.#render(ctx, 'public/for_principals', {})
  }

  async forOperators(ctx: HttpContext) {
    return this.#render(ctx, 'public/for_operators', {})
  }

  async forSupervisors(ctx: HttpContext) {
    return this.#render(ctx, 'public/for_supervisors', {})
  }

  async levelSd(ctx: HttpContext) {
    return this.#render(ctx, 'public/level_sd', {})
  }

  async levelMadrasah(ctx: HttpContext) {
    return this.#render(ctx, 'public/level_madrasah', {})
  }

  async about(ctx: HttpContext) {
    return this.#render(ctx, 'public/about', {})
  }

  async security(ctx: HttpContext) {
    return this.#render(ctx, 'public/security', {})
  }

  async aiPolicy(ctx: HttpContext) {
    return this.#render(ctx, 'public/ai_policy', {})
  }

  /** Bantuan: the ways back into the app for people who are not signed in. */
  async help(ctx: HttpContext) {
    return this.#render(ctx, 'public/help', {
      links: {
        forgotPassword: areaUrl('app', '/lupa-kata-sandi'),
        askHelp: areaUrl('app', '/minta-bantuan'),
      },
    })
  }

  /** sitemap.xml: every public page from the route list (D-507). */
  async sitemap({ response }: HttpContext) {
    response.header('Content-Type', 'application/xml; charset=utf-8')
    const { sitemap } = await publicCacheSeconds()
    response.header('Cache-Control', `public, max-age=${sitemap}`)
    return sitemapXml()
  }

  async announcements(ctx: HttpContext) {
    const { halaman } = await ctx.request.validateUsing(pageValidator, { data: ctx.request.qs() })
    const page = halaman ?? 1
    const query = visiblePublicly()
    const total = Number(
      ((await query.clone().count('* as count').first()) as { count: string }).count
    )
    const rows = (await query
      .select('a.slug', 'a.title', 'a.summary', 'a.body', 'a.starts_at', 'a.published_at')
      .orderByRaw('greatest(a.starts_at, a.published_at) desc')
      .orderBy('a.id', 'desc')
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE)) as {
      slug: string
      title: string
      summary: string | null
      body: string
      starts_at: Date | null
      published_at: Date
    }[]
    const lastPage = Math.max(1, Math.ceil(total / PER_PAGE))
    return this.#render(ctx, 'public/announcements', {
      items: rows.map((row) => ({
        href: `/kabar/${row.slug}`,
        title: row.title,
        summary: row.summary ?? markdownToText(row.body),
        date: longDate(
          DateTime.fromJSDate(
            row.starts_at && row.starts_at > row.published_at ? row.starts_at : row.published_at
          )
        ),
      })),
      previous: page > 1 ? `/kabar?halaman=${page - 1}` : null,
      next: page < lastPage ? `/kabar?halaman=${page + 1}` : null,
    })
  }

  async announcement(ctx: HttpContext) {
    const row = (await visiblePublicly()
      .where('a.slug', String(ctx.params.slug))
      .select('a.id')
      .first()) as { id: number } | null
    if (!row) return this.#notFound(ctx)
    const announcement = await Announcement.findOrFail(row.id)
    const shown =
      announcement.startsAt && announcement.startsAt > announcement.publishedAt!
        ? announcement.startsAt
        : announcement.publishedAt!
    return this.#render(ctx, 'public/article', {
      title: announcement.title,
      description: announcement.summary ?? markdownToText(announcement.body),
      path: `/kabar/${announcement.slug}`,
      back: { href: '/kabar', label: ctx.i18n.t('publishing.public.announcements.back') },
      meta: [longDate(shown)],
      links: [],
      html: renderMarkdown(announcement.body),
    })
  }

  async events(ctx: HttpContext) {
    const now = DateTime.now()
    const published = Event.query().where('status', 'published').whereNull('archived_at')
    const upcoming = await published
      .clone()
      .whereRaw('coalesce(ends_at, starts_at) >= ?', [now.toJSDate()])
      .orderBy('starts_at', 'asc')
      .limit(50)
    const past = await published
      .clone()
      .whereRaw('coalesce(ends_at, starts_at) < ?', [now.toJSDate()])
      .orderBy('starts_at', 'desc')
      .limit(PER_PAGE)
    return this.#render(ctx, 'public/events', {
      upcoming: upcoming.map((event) => this.#eventCard(ctx, event)),
      past: past.map((event) => this.#eventCard(ctx, event)),
    })
  }

  async event(ctx: HttpContext) {
    const event = await Event.query()
      .where('status', 'published')
      .whereNull('archived_at')
      .where('slug', String(ctx.params.slug))
      .first()
    if (!event) return this.#notFound(ctx)
    const card = this.#eventCard(ctx, event)
    return this.#render(ctx, 'public/article', {
      title: event.title,
      description: event.summary ?? markdownToText(event.body),
      path: card.href,
      back: { href: '/acara', label: ctx.i18n.t('publishing.public.events.back') },
      meta: [card.when, card.where].filter(Boolean),
      links: card.links,
      html: renderMarkdown(event.body),
    })
  }

  async stories(ctx: HttpContext) {
    const rows = await Story.query()
      .where('status', 'published')
      .whereNull('archived_at')
      .orderBy('published_at', 'desc')
      .limit(50)
    return this.#render(ctx, 'public/stories', {
      items: rows.map((story) => ({
        href: `/cerita-sekolah/${story.slug}`,
        title: story.title,
        school: story.schoolName,
        summary: story.summary ?? markdownToText(story.body),
      })),
    })
  }

  async story(ctx: HttpContext) {
    const story = await Story.query()
      .where('status', 'published')
      .whereNull('archived_at')
      .where('slug', String(ctx.params.slug))
      .first()
    if (!story) return this.#notFound(ctx)
    return this.#render(ctx, 'public/article', {
      title: story.title,
      description: story.summary ?? markdownToText(story.body),
      path: `/cerita-sekolah/${story.slug}`,
      back: { href: '/cerita-sekolah', label: ctx.i18n.t('publishing.public.stories.back') },
      meta: [story.schoolName, longDate(story.publishedAt!)],
      links: [],
      html: renderMarkdown(story.body),
    })
  }

  async terms(ctx: HttpContext) {
    return this.legal(ctx, 'terms')
  }

  async privacy(ctx: HttpContext) {
    return this.legal(ctx, 'privacy')
  }

  async studentData(ctx: HttpContext) {
    return this.legal(ctx, 'student_data')
  }

  /** One legal page: the version in force, or `?versi=N` for any published version. */
  async legal(ctx: HttpContext, key: LegalKey) {
    const { versi } = await ctx.request.validateUsing(pageValidator, { data: ctx.request.qs() })
    const versions = await publishedVersions(key)
    const current = await currentVersion(key)
    const upcoming = await upcomingVersion(key)
    let shown: LegalDocument | null = current ?? null
    if (versi !== undefined) {
      shown = versions.find((version) => version.version === versi) ?? null
      if (!shown) return this.#notFound(ctx)
    }
    const path = LEGAL_PATHS[key]
    return this.#render(ctx, 'public/legal', {
      title: shown?.title ?? ctx.i18n.t(`publishing.legal.titles.${key}`),
      description: ctx.i18n.t('publishing.public.legal.description'),
      path: versi === undefined ? path : `${path}?versi=${versi}`,
      document: shown
        ? {
            version: ctx.i18n.t('publishing.public.legal.version', { version: shown.version }),
            effective: ctx.i18n.t('publishing.public.legal.effective_since', {
              date: longDate(shown.effectiveOn),
            }),
            html: renderMarkdown(shown.body),
            isCurrent: current?.id === shown.id,
          }
        : null,
      upcoming:
        upcoming && upcoming.id !== shown?.id
          ? {
              text: ctx.i18n.t('publishing.public.legal.upcoming', {
                version: upcoming.version,
                date: longDate(upcoming.effectiveOn),
              }),
              href: `${path}?versi=${upcoming.version}`,
            }
          : null,
      currentHref: current && shown && current.id !== shown.id ? path : null,
      versions: versions
        .filter((version) => version.id !== shown?.id)
        .map((version) => ({
          href: `${path}?versi=${version.version}`,
          label: ctx.i18n.t('publishing.public.legal.version_item', {
            version: version.version,
            date: longDate(version.effectiveOn),
          }),
        })),
    })
  }

  #eventCard(ctx: HttpContext, event: Event) {
    const start = event.startsAt
    const end = event.endsAt
    const sameDay = end && end.setZone(ZONE).hasSame(start.setZone(ZONE), 'day')
    const when = end
      ? sameDay
        ? `${longDate(start)}, ${clockTime(start).replace(' WIB', '')}–${clockTime(end)}`
        : `${longDate(start)}, ${clockTime(start)} – ${longDate(end)}, ${clockTime(end)}`
      : `${longDate(start)}, ${clockTime(start)}`
    const where = [
      event.place,
      event.onlineUrl ? ctx.i18n.t('publishing.public.events.online') : null,
    ]
      .filter(Boolean)
      .join(' · ')
    const links = [
      event.registrationUrl
        ? {
            href: event.registrationUrl,
            label: ctx.i18n.t('publishing.public.events.register'),
          }
        : null,
      event.onlineUrl
        ? { href: event.onlineUrl, label: ctx.i18n.t('publishing.public.events.join') }
        : null,
    ].filter((link) => link !== null)
    return {
      href: `/acara/${event.slug}`,
      title: event.title,
      summary: event.summary ?? markdownToText(event.body),
      when,
      where,
      links,
    }
  }

  async #notFound(ctx: HttpContext) {
    ctx.response.status(404)
    return this.#render(ctx, 'public/not_found', {}, false)
  }

  /**
   * Renders a public page with what every public page needs
   * (app/publishing/site.ts). Public pages may be cached briefly by
   * Cloudflare.
   */
  async #render(ctx: HttpContext, page: PublicPage, props: Record<string, unknown>, cache = true) {
    await publicHeaders(ctx, { cache })
    return ctx.inertia.render(page, { ...props, site: await siteProps() } as never)
  }
}

type PublicPage =
  | 'public/home'
  | 'public/features'
  | 'public/pricing'
  | 'public/for_teachers'
  | 'public/for_principals'
  | 'public/for_operators'
  | 'public/for_supervisors'
  | 'public/level_sd'
  | 'public/level_madrasah'
  | 'public/about'
  | 'public/security'
  | 'public/ai_policy'
  | 'public/help'
  | 'public/announcements'
  | 'public/events'
  | 'public/stories'
  | 'public/article'
  | 'public/legal'
  | 'public/not_found'
