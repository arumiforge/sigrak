import { useMemo, useState } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { motion } from 'motion/react'
import { useFormatWhen } from '~/components/configuration/change_list'
import {
  FeatureStatusChip,
  featurePath,
  useGroupText,
  usePlanRoleText,
  type FeatureListItem,
} from '~/components/configuration/feature_switches'
import { Icon } from '~/components/icon'
import { ContextSourceBadge } from '~/components/layers/context_source_badge'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Alert, AlertActions, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { consoleContextOf } from '~/lib/console_context'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/** One `site.shipped` key: true is "Sudah tersedia", false "Segera hadir". */
type ShippedRow = { key: string; value: boolean; labelKey: string }
/** One `site.links` key; a link whose page does not exist cannot be shown. */
type LinkRow = { key: string; value: boolean; labelKey: string; routeExists: boolean }

type Props = {
  /**
   * The switches; null when the list could not be read (error panel with
   * "Coba lagi"). Not `features`: that name is the shared on/off map.
   */
  switches: FeatureListItem[] | null
  site: { shipped: ShippedRow[]; links: LinkRow[]; waiting: number }
  can: { manage: boolean; owner: boolean; twoFactor: boolean }
}

const SITE_PATH = '/situs-publik'

/**
 * Sakelar fitur (RS-74 part b, admin-panel.md §11, D-577): every
 * feature with a switch and who gets it, and the public site's
 * "Segera hadir" tags and links. Changes open the Ringkasan; the list
 * itself only reads.
 */
export default function FeatureSwitches({ switches, site, can }: Props) {
  const t = useT()
  const [tab, setTab] = useState('app')

  return (
    <>
      <PageHeader
        title={t('console.feature_switches.title')}
        description={t('console.feature_switches.intro')}
      />
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList aria-label={t('console.feature_switches.title')}>
          <TabsTrigger value="app">{t('console.feature_switches.tabs.app')}</TabsTrigger>
          <TabsTrigger value="site">{t('console.feature_switches.tabs.site')}</TabsTrigger>
        </TabsList>
        <TabsContent value="app">
          <FeatureList features={switches} />
        </TabsContent>
        <TabsContent value="site">
          <SiteSwitches site={site} canManage={can.manage} />
        </TabsContent>
      </Tabs>
    </>
  )
}

function FeatureList({ features }: { features: FeatureListItem[] | null }) {
  const t = useT()
  const [retrying, setRetrying] = useState(false)

  if (features === null) {
    return (
      <Alert variant="destructive">
        <AlertDescription>{t('console.feature_switches.error')}</AlertDescription>
        <AlertActions>
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={retrying}
            onClick={() =>
              router.reload({
                only: ['switches'],
                onStart: () => setRetrying(true),
                onFinish: () => setRetrying(false),
              })
            }
          >
            {t('console.feature_switches.retry')}
          </Button>
        </AlertActions>
      </Alert>
    )
  }

  if (features.length === 0) {
    return <EmptyState icon="toggle" description={t('console.feature_switches.empty')} />
  }

  return (
    <motion.ul
      aria-label={t('console.feature_switches.list_caption')}
      className="grid gap-3"
      variants={variants.list}
      initial="hidden"
      animate="visible"
    >
      {features.map((feature) => (
        <motion.li key={feature.key} variants={variants.listItem}>
          <FeatureCard feature={feature} />
        </motion.li>
      ))}
    </motion.ul>
  )
}

function FeatureCard({ feature }: { feature: FeatureListItem }) {
  const t = useT()
  const groupText = useGroupText()
  const planRoleText = usePlanRoleText()
  const formatWhen = useFormatWhen()
  const label = t(feature.labelKey)
  const help = t(feature.helpKey)
  const context = consoleContextOf(usePage().props as Record<string, unknown>)
  const enabledHere = context && context.kind !== 'global' ? (feature.contextEnabled ?? null) : null

  const lastChange = feature.lastChange
    ? feature.lastChange.by
      ? t('console.feature_switches.last_change', {
          when: formatWhen(feature.lastChange.at),
          name: feature.lastChange.by,
        })
      : t('console.feature_switches.last_change_unknown', {
          when: formatWhen(feature.lastChange.at),
        })
    : t('console.feature_switches.never_changed')

  return (
    <Link
      href={featurePath(feature.name)}
      aria-label={t('console.feature_switches.open', { name: label })}
      className="group flex flex-col gap-3 rounded-xl border bg-card p-4 shadow-xs transition-colors hover:border-foreground/30 sm:flex-row sm:items-start sm:justify-between sm:p-5"
    >
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-muted-foreground">{groupText(feature.group)}</p>
        <h2 className="mt-0.5 text-base font-bold group-hover:underline">{label}</h2>
        {help !== feature.helpKey && <p className="mt-1 text-sm text-muted-foreground">{help}</p>}
        <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
          <div>
            <dt className="inline text-muted-foreground">
              {t('console.feature_switches.columns.plan')}:
            </dt>{' '}
            <dd className="inline font-medium">{planRoleText(feature.planRole)}</dd>
          </div>
          <div>
            <dt className="inline text-muted-foreground">
              {t('console.feature_switches.columns.last_change')}:
            </dt>{' '}
            <dd className="inline font-medium">{lastChange}</dd>
          </div>
        </dl>
        {feature.envWins && (
          <p className="mt-2 flex items-start gap-1.5 text-sm text-warning">
            <Icon name="lock" size={16} className="mt-0.5 shrink-0" />
            {t('console.feature_switches.env_note')}
          </p>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-2 sm:flex-col sm:items-end">
        <FeatureStatusChip summary={feature.summary} />
        {enabledHere !== null && context && (
          <StatusChip tone={enabledHere ? 'success' : 'neutral'}>
            {t(enabledHere ? 'nav.context.feature_on' : 'nav.context.feature_off', {
              name: context.name,
            })}
          </StatusChip>
        )}
        {enabledHere !== null && feature.contextSource && (
          <ContextSourceBadge source={feature.contextSource} />
        )}
        {feature.waiting > 0 && (
          <StatusChip tone="warning" icon>
            <span aria-hidden>{t('console.feature_switches.waiting')}</span>
            <span className="sr-only">
              {t('console.feature_switches.waiting_count', {
                count: formatNumber(feature.waiting),
              })}
            </span>
          </StatusChip>
        )}
        <Icon name="chevron-right" size={20} className="hidden text-muted-foreground sm:block" />
      </div>
    </Link>
  )
}

/**
 * The public site's switches: one checkbox per shipped feature and per
 * link, saved together (one usulan, `POST /situs-publik`).
 */
function SiteSwitches({ site, canManage }: { site: Props['site']; canManage: boolean }) {
  const t = useT()
  const mayOpenApprovals = useMayOpenApprovals()
  const initial = useMemo(
    () => ({
      shipped: Object.fromEntries(site.shipped.map((row) => [row.key, row.value])),
      links: Object.fromEntries(site.links.map((row) => [row.key, row.value])),
    }),
    [site]
  )
  const [shipped, setShipped] = useState<Record<string, boolean>>(initial.shipped)
  const [links, setLinks] = useState<Record<string, boolean>>(initial.links)
  const [sending, setSending] = useState(false)
  const waiting = site.waiting > 0
  const locked = !canManage || waiting

  const changed =
    site.shipped.some((row) => shipped[row.key] !== row.value) ||
    site.links.some((row) => links[row.key] !== row.value)

  if (site.shipped.length === 0 && site.links.length === 0) {
    return <EmptyState icon="globe" description={t('console.feature_switches.site.empty')} />
  }

  const send = () =>
    router.post(
      SITE_PATH,
      { shipped, links },
      {
        preserveScroll: true,
        onStart: () => setSending(true),
        onFinish: () => setSending(false),
      }
    )

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted-foreground">{t('console.feature_switches.site.intro')}</p>
      {waiting && (
        <Alert variant="warning">
          <AlertDescription>
            {t('console.feature_switches.site.waiting', { count: formatNumber(site.waiting) })}
          </AlertDescription>
          {mayOpenApprovals && (
            <AlertActions>
              <Button asChild variant="outline" size="sm">
                <Link href="/persetujuan">{t('console.feature_switches.detail.pending_link')}</Link>
              </Button>
            </AlertActions>
          )}
        </Alert>
      )}
      {!canManage && (
        <Alert variant="info">
          <AlertDescription>{t('console.feature_switches.detail.read_only')}</AlertDescription>
        </Alert>
      )}

      {site.shipped.length > 0 && (
        <Section
          title={t('console.feature_switches.site.shipped_title')}
          description={t('console.feature_switches.site.shipped_intro')}
        >
          <ul className="divide-y">
            {site.shipped.map((row) => (
              <SiteRow
                key={row.key}
                id={`shipped-${row.key}`}
                label={t(row.labelKey)}
                checkLabel={t('console.feature_switches.site.shipped_toggle')}
                checked={shipped[row.key] ?? row.value}
                disabled={locked}
                status={
                  (shipped[row.key] ?? row.value)
                    ? t('console.feature_switches.site.shipped_on')
                    : t('console.feature_switches.site.shipped_off')
                }
                positive={shipped[row.key] ?? row.value}
                onChange={(value) => setShipped((now) => ({ ...now, [row.key]: value }))}
              />
            ))}
          </ul>
        </Section>
      )}

      {site.links.length > 0 && (
        <Section
          title={t('console.feature_switches.site.links_title')}
          description={t('console.feature_switches.site.links_intro')}
        >
          <ul className="divide-y">
            {site.links.map((row) => {
              const value = row.routeExists && (links[row.key] ?? row.value)
              return (
                <SiteRow
                  key={row.key}
                  id={`link-${row.key}`}
                  label={t(row.labelKey)}
                  checkLabel={t('console.feature_switches.site.link_shown')}
                  checked={value}
                  disabled={locked || !row.routeExists}
                  status={
                    value
                      ? t('console.feature_switches.site.link_shown')
                      : t('console.feature_switches.site.link_hidden')
                  }
                  positive={value}
                  reason={row.routeExists ? null : t('console.feature_switches.site.link_no_page')}
                  onChange={(next) => setLinks((now) => ({ ...now, [row.key]: next }))}
                />
              )
            })}
          </ul>
        </Section>
      )}

      {canManage && (
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          {changed && (
            <Button
              type="button"
              variant="ghost"
              disabled={sending}
              onClick={() => {
                setShipped(initial.shipped)
                setLinks(initial.links)
              }}
            >
              {t('console.feature_switches.detail.discard')}
            </Button>
          )}
          <Button type="button" disabled={!changed || locked} loading={sending} onClick={send}>
            {t('console.feature_switches.site.save')}
          </Button>
        </div>
      )}
    </div>
  )
}

function SiteRow({
  id,
  label,
  checkLabel,
  checked,
  disabled,
  status,
  positive,
  reason,
  onChange,
}: {
  id: string
  label: string
  checkLabel: string
  checked: boolean
  disabled: boolean
  status: string
  positive: boolean
  reason?: string | null
  onChange: (value: boolean) => void
}) {
  return (
    <li className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-semibold">{label}</p>
        {reason && <p className="mt-0.5 text-sm text-muted-foreground">{reason}</p>}
      </div>
      <div className="flex items-center gap-3">
        <StatusChip tone={positive ? 'success' : 'neutral'}>{status}</StatusChip>
        <label
          htmlFor={id}
          className={cn(
            'inline-flex min-h-11 items-center gap-2 text-sm font-medium',
            disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer'
          )}
        >
          <Checkbox
            id={id}
            checked={checked}
            disabled={disabled}
            onCheckedChange={(value) => onChange(value === true)}
            aria-label={`${label}: ${checkLabel}`}
          />
          {checkLabel}
        </label>
      </div>
    </li>
  )
}
