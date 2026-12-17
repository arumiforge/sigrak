import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import {
  TARGET_KINDS,
  changesOf,
  clampPercent,
  effectiveLock,
  emergencyBlocked,
  historyHref,
  initialDraft,
  targetEditable,
  targetId,
  type Draft,
  type DraftEntry,
  type TargetKind,
  type TargetRow,
  type TargetValue,
} from '~/components/configuration/feature_draft'
import {
  FeatureStatusChip,
  featurePath,
  postJson,
  useOptionalText,
  usePlanRoleText,
  useRegionText,
  useTargetSearch,
  type FeatureDetail,
  type PendingItem,
  type RegionOption,
  type SchoolOption,
} from '~/components/configuration/feature_switches'
import { Icon } from '~/components/icon'
import { ContextSourceBadge } from '~/components/layers/context_source_badge'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Alert, AlertActions, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Checkbox } from '~/components/ui/checkbox'
import { RadioGroup, RadioGroupItem } from '~/components/ui/radio_group'
import { Slider } from '~/components/ui/slider'
import { consoleContextOf, type SourceView } from '~/lib/console_context'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { spring } from '~/lib/motion'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

type Count = { on: number; total: number }

type Props = {
  feature: FeatureDetail
  targets: TargetRow[]
  pending: PendingItem[]
  count: Count
  options: {
    plans: string[]
    levels: string[]
    regionSearchUrl?: string
    schoolSearchUrl?: string
  }
  can: {
    manage: boolean
    owner: boolean
    /** Whether the Pemilik has an authenticator; missing counts as yes (the server checks). */
    twoFactor?: boolean
    allowedKinds: TargetKind[]
  }
  /** On or off for the console context; null when it does not say (RS-77). */
  contextEnabled?: boolean | null
  /** Where that state comes from for the console context. */
  contextSource?: SourceView | null
}

const REGION_SEARCH = '/sakelar-fitur/cari-wilayah'
const SCHOOL_SEARCH = '/sakelar-fitur/cari-sekolah'
const APPROVALS = '/persetujuan'
const TWO_FACTOR = '/akun/verifikasi-dua-langkah'

/**
 * One feature's switch (RS-74 part b, admin-panel.md §11, D-576,
 * D-577): who gets it per target kind, the live count of schools, and
 * "Matikan darurat". The edits stay a draft until "Lihat ringkasan"
 * opens the Ringkasan (`POST /sakelar-fitur/:name`).
 */
export default function FeatureSwitch({
  feature,
  targets,
  pending,
  count,
  options,
  can,
  contextEnabled = null,
  contextSource = null,
}: Props) {
  const t = useT()
  const mayOpenApprovals = useMayOpenApprovals()
  const label = t(feature.labelKey)
  const help = t(feature.helpKey)
  const planRoleText = usePlanRoleText()
  const page = usePage()
  const errors = page.props.errors as Record<string, string> | undefined
  const context = consoleContextOf(page.props as Record<string, unknown>)
  // Outside Nasional the header says how the switch stands for the context (§5).
  const enabledHere = context && context.kind !== 'global' ? contextEnabled : null

  const stored = useMemo(() => initialDraft(targets), [targets])
  const [draft, setDraft] = useState<Draft>(stored)
  // New targets from the server (after a save or reload) restart the draft.
  const [draftBase, setDraftBase] = useState(stored)
  if (draftBase !== stored) {
    setDraftBase(stored)
    setDraft(stored)
  }

  const changes = useMemo(
    () => changesOf(feature.key, targets, draft),
    [feature.key, targets, draft]
  )
  // The context picker asks before it drops a draft that differs from the stored targets.
  useUnsavedEdits(changes.length > 0)
  const pendingOpen = pending.length > 0
  const editable = (kind: TargetKind) => targetEditable(kind, can, pendingOpen)

  const kinds = TARGET_KINDS.filter((kind) => kind === 'global' || feature.targets.includes(kind))
  const [sending, setSending] = useState(false)

  const setEntry = (
    kind: TargetKind,
    ref: string | null,
    refName: string | null,
    patch: Partial<Pick<DraftEntry, 'value' | 'locked'>>
  ) =>
    setDraft((now) => {
      const id = targetId(kind, ref)
      const before = now[id] ?? { kind, ref, refName, value: null, locked: false }
      return { ...now, [id]: { ...before, ...patch } }
    })

  const removeEntry = (kind: TargetKind, ref: string | null) =>
    setDraft((now) => {
      const next = { ...now }
      delete next[targetId(kind, ref)]
      return next
    })

  const proposedFor = (kind: TargetKind, ref: string | null) =>
    pending.find(
      (item) => item.featureTarget.kind === kind && (item.featureTarget.ref ?? null) === ref
    )

  const send = () =>
    router.post(
      featurePath(feature.name),
      { changes },
      {
        preserveScroll: true,
        onStart: () => setSending(true),
        onFinish: () => setSending(false),
      }
    )

  const changeError = errors
    ? Object.entries(errors).find(([key]) => key === 'changes' || key.startsWith('changes.'))?.[1]
    : undefined

  const blockProps = {
    feature,
    draft,
    stored,
    setEntry,
    removeEntry,
    proposedFor,
  }

  return (
    <>
      <PageHeader
        title={label}
        back={{ href: '/sakelar-fitur', label: t('console.feature_switches.detail.back') }}
        description={help !== feature.helpKey ? help : undefined}
        meta={
          <span className="flex flex-wrap items-center gap-2">
            <FeatureStatusChip summary={feature.summary} />
            {enabledHere !== null && context && (
              <StatusChip tone={enabledHere ? 'success' : 'neutral'}>
                {t(enabledHere ? 'nav.context.feature_on' : 'nav.context.feature_off', {
                  name: context.name,
                })}
              </StatusChip>
            )}
            {enabledHere !== null && contextSource && <ContextSourceBadge source={contextSource} />}
            <span className="text-sm text-muted-foreground">{planRoleText(feature.planRole)}</span>
            <span className="text-sm text-muted-foreground">
              {t('console.feature_switches.detail.default', {
                value: feature.default
                  ? t('console.feature_switches.choice.on')
                  : t('console.feature_switches.choice.off'),
              })}
            </span>
          </span>
        }
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link href={historyHref(feature.key, 'feature')}>
                {t('console.feature_switches.detail.history')}
              </Link>
            </Button>
            {can.manage && can.allowedKinds.includes('global') && (
              <EmergencyOff
                feature={feature}
                label={label}
                owner={can.owner}
                twoFactor={can.twoFactor ?? true}
                blocked={emergencyBlocked(pending)}
              />
            )}
          </div>
        }
      />

      <div className="grid gap-4 pb-24">
        {feature.envWins && (
          <Alert variant="warning">
            <AlertDescription>
              {feature.env
                ? t('console.feature_switches.env_note_named', { env: feature.env })
                : t('console.feature_switches.env_note')}
            </AlertDescription>
          </Alert>
        )}
        {pendingOpen && (
          <Alert variant="warning">
            <AlertDescription>
              {t('console.feature_switches.detail.pending_banner')}
            </AlertDescription>
            {mayOpenApprovals && (
              <AlertActions>
                <Button asChild variant="outline" size="sm">
                  <Link href={APPROVALS}>{t('console.feature_switches.detail.pending_link')}</Link>
                </Button>
              </AlertActions>
            )}
          </Alert>
        )}
        {!can.manage && (
          <Alert variant="info">
            <AlertDescription>{t('console.feature_switches.detail.read_only')}</AlertDescription>
          </Alert>
        )}
        {changeError && (
          <Alert variant="destructive">
            <AlertDescription>{changeError}</AlertDescription>
          </Alert>
        )}

        <LiveCount featureName={feature.name} count={count} changes={changes} />

        <div>
          <h2 className="text-lg font-bold">{t('console.feature_switches.detail.who_title')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {t('console.feature_switches.detail.who_intro')}
          </p>
        </div>

        {kinds.map((kind) => {
          const disabled = !editable(kind)
          const note =
            can.manage && !pendingOpen && disabled
              ? t('console.feature_switches.detail.kind_not_allowed')
              : null
          return (
            <Section
              key={kind}
              title={t(`console.feature_switches.blocks.${kind}.title`)}
              description={t(`console.feature_switches.blocks.${kind}.intro`)}
            >
              {note && <p className="mb-3 text-sm text-muted-foreground">{note}</p>}
              {kind === 'global' && <GlobalBlock {...blockProps} disabled={disabled} />}
              {kind === 'plan' && (
                <CodeBlock {...blockProps} kind="plan" codes={options.plans} disabled={disabled} />
              )}
              {kind === 'level' && (
                <CodeBlock
                  {...blockProps}
                  kind="level"
                  codes={options.levels}
                  disabled={disabled}
                />
              )}
              {kind === 'region' && (
                <PickedBlock
                  {...blockProps}
                  kind="region"
                  searchUrl={options.regionSearchUrl ?? REGION_SEARCH}
                  disabled={disabled}
                />
              )}
              {kind === 'school' && (
                <PickedBlock
                  {...blockProps}
                  kind="school"
                  searchUrl={options.schoolSearchUrl ?? SCHOOL_SEARCH}
                  disabled={disabled}
                />
              )}
              {kind === 'rollout' && <RolloutBlock {...blockProps} disabled={disabled} />}
            </Section>
          )
        })}
      </div>

      <AnimatePresence>
        {changes.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={spring.snappy}
            className="sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 mt-4 flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-4"
            role="region"
            aria-label={t('console.feature_switches.detail.unsaved', {
              count: formatNumber(changes.length),
            })}
          >
            <p className="text-sm font-semibold" aria-live="polite">
              {t('console.feature_switches.detail.unsaved', {
                count: formatNumber(changes.length),
              })}
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row">
              <Button
                type="button"
                variant="ghost"
                disabled={sending}
                onClick={() => setDraft(stored)}
              >
                {t('console.feature_switches.detail.discard')}
              </Button>
              <Button type="button" loading={sending} onClick={send}>
                {t('console.feature_switches.detail.review')}
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

type BlockProps = {
  feature: FeatureDetail
  draft: Draft
  stored: Draft
  disabled: boolean
  setEntry: (
    kind: TargetKind,
    ref: string | null,
    refName: string | null,
    patch: Partial<Pick<DraftEntry, 'value' | 'locked'>>
  ) => void
  removeEntry: (kind: TargetKind, ref: string | null) => void
  proposedFor: (kind: TargetKind, ref: string | null) => PendingItem | undefined
}

/* ----------------------------------------------------------------------
 * Live count
 * -------------------------------------------------------------------- */

/**
 * "Aktif untuk 412 dari 1.650 sekolah" now and, with a draft, after
 * it: asked from `/hitung` a short pause after the last edit.
 */
function LiveCount({
  featureName,
  count,
  changes,
}: {
  featureName: string
  count: Count
  changes: unknown[]
}) {
  const t = useT()
  const body = JSON.stringify(changes)
  const [answer, setAnswer] = useState<{ body: string; count: Count | null } | null>(null)

  useEffect(() => {
    if (changes.length === 0) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const next = await postJson<Count>(
          `${featurePath(featureName)}/hitung`,
          { changes: JSON.parse(body) },
          controller.signal
        )
        setAnswer({ body, count: next })
      } catch {
        if (!controller.signal.aborted) setAnswer({ body, count: null })
      }
    }, 400)
    return () => {
      controller.abort()
      clearTimeout(timer)
    }
    // `body` carries the changes; the array itself is new each render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [featureName, body])

  const countText = (value: Count) =>
    t('console.feature_switches.detail.count', {
      on: formatNumber(value.on),
      total: formatNumber(value.total),
    })

  const ready = answer?.body === body
  let draftText: ReactNode = null
  if (changes.length > 0) {
    if (!ready) draftText = t('console.feature_switches.detail.count_loading')
    else if (answer.count) draftText = countText(answer.count)
    else draftText = t('console.feature_switches.detail.count_failed')
  }

  return (
    <div className="grid gap-3 rounded-xl border bg-card p-4 shadow-xs sm:grid-cols-2 sm:p-5">
      <div>
        <p className="text-xs font-semibold text-muted-foreground">
          {t('console.feature_switches.detail.count_now')}
        </p>
        <p className="mt-0.5 text-lg font-bold tabular-nums">{countText(count)}</p>
      </div>
      {changes.length > 0 && (
        <div aria-live="polite">
          <p className="text-xs font-semibold text-muted-foreground">
            {t('console.feature_switches.detail.count_draft')}
          </p>
          <p className="mt-0.5 text-lg font-bold text-primary tabular-nums">{draftText}</p>
        </div>
      )}
      <p className="text-xs text-muted-foreground sm:col-span-2">
        {t('console.feature_switches.detail.count_note')}
      </p>
    </div>
  )
}

/* ----------------------------------------------------------------------
 * Target rows
 * -------------------------------------------------------------------- */

function choiceOf(value: TargetValue): 'on' | 'off' | 'unset' {
  if (value === null) return 'unset'
  return value ? 'on' : 'off'
}

function useProposedText() {
  const t = useT()
  return (item: PendingItem) => {
    if (item.clears || item.next === null) {
      return t('console.feature_switches.detail.proposed_cleared')
    }
    const value =
      typeof item.next === 'number'
        ? t('console.feature_switches.rollout_value', { count: formatNumber(item.next) })
        : item.next
          ? t('console.feature_switches.choice.on')
          : t('console.feature_switches.choice.off')
    return t('console.feature_switches.detail.proposed', { value })
  }
}

/**
 * One target with Aktif, Mati and Tidak diatur, its lock where the kind
 * may lock, and the value an open usulan proposes.
 */
function ChoiceRow({
  id,
  name,
  sub,
  entry,
  lockable,
  disabled,
  proposed,
  onValue,
  onLock,
  onRemove,
  removeLabel,
}: {
  id: string
  name: string
  sub?: string | null
  entry: Pick<DraftEntry, 'kind' | 'value' | 'locked'>
  lockable: boolean
  disabled: boolean
  proposed?: PendingItem
  onValue: (value: boolean | null) => void
  onLock: (locked: boolean) => void
  onRemove?: () => void
  removeLabel?: string
}) {
  const t = useT()
  const proposedText = useProposedText()
  const choice = choiceOf(entry.value)
  const globalOff = entry.kind === 'global' && entry.value === false
  const fieldId = `target-${id.replace(/[^a-z0-9-]/gi, '-')}`

  return (
    <li className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 md:flex-row md:items-start md:justify-between">
      <div className="min-w-0 md:pt-2.5">
        <p className="font-semibold" id={`${fieldId}-name`}>
          {name}
        </p>
        {sub && <p className="text-sm text-muted-foreground">{sub}</p>}
        {proposed && (
          <StatusChip tone="warning" icon className="mt-1.5">
            {proposedText(proposed)}
          </StatusChip>
        )}
      </div>
      <div className="flex flex-col gap-2 md:items-end">
        <div className="flex items-center gap-2">
          <RadioGroup
            value={choice}
            onValueChange={(next) => onValue(next === 'unset' ? null : next === 'on')}
            disabled={disabled}
            aria-label={t('console.feature_switches.choice_label', { target: name })}
            className="flex flex-wrap gap-x-5 gap-y-1"
          >
            {(['on', 'off', 'unset'] as const).map((option) => (
              <label
                key={option}
                htmlFor={`${fieldId}-${option}`}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 text-sm font-medium',
                  disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer'
                )}
              >
                <RadioGroupItem value={option} id={`${fieldId}-${option}`} />
                {t(`console.feature_switches.choice.${option}`)}
              </label>
            ))}
          </RadioGroup>
          {onRemove && removeLabel && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={onRemove}
              disabled={disabled}
              aria-label={removeLabel}
            >
              <Icon name="close" size={18} />
            </Button>
          )}
        </div>
        {globalOff ? (
          <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Icon name="lock" size={16} />
            {t('console.feature_switches.global_off_locked')}
          </p>
        ) : (
          lockable &&
          entry.value !== null && (
            <label
              htmlFor={`${fieldId}-lock`}
              className={cn(
                'inline-flex min-h-11 items-start gap-2 text-sm',
                disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer'
              )}
            >
              <Checkbox
                id={`${fieldId}-lock`}
                checked={effectiveLock(entry)}
                disabled={disabled}
                onCheckedChange={(value) => onLock(value === true)}
                className="mt-0.5"
              />
              <span>
                <span className="font-medium">{t('console.feature_switches.lock')}</span>
                <span className="block text-muted-foreground">
                  {t('console.feature_switches.lock_hint')}
                </span>
              </span>
            </label>
          )
        )}
      </div>
    </li>
  )
}

function entryOf(draft: Draft, kind: TargetKind, ref: string | null): DraftEntry {
  return draft[targetId(kind, ref)] ?? { kind, ref, refName: null, value: null, locked: false }
}

function GlobalBlock({ draft, disabled, setEntry, proposedFor }: BlockProps) {
  const t = useT()
  const entry = entryOf(draft, 'global', null)
  return (
    <ul>
      <ChoiceRow
        id="global"
        name={t('console.feature_switches.blocks.global.title')}
        entry={entry}
        lockable
        disabled={disabled}
        proposed={proposedFor('global', null)}
        onValue={(value) => setEntry('global', null, null, { value })}
        onLock={(locked) => setEntry('global', null, null, { locked })}
      />
    </ul>
  )
}

/** Plans or levels: one row per code the server offers. */
function CodeBlock({
  kind,
  codes,
  draft,
  disabled,
  setEntry,
  proposedFor,
}: BlockProps & { kind: 'plan' | 'level'; codes: string[] }) {
  const optional = useOptionalText()
  const nameOf = (code: string) =>
    kind === 'plan'
      ? optional(`console.feature_switches.plans.${code}`, code)
      : optional(`console.levels.${code}`, code.toUpperCase())
  // Codes stored but no longer offered still show, so they can be cleared.
  const all = [
    ...codes,
    ...Object.values(draft)
      .filter((entry) => entry.kind === kind && entry.ref && !codes.includes(entry.ref))
      .map((entry) => entry.ref as string),
  ]
  return (
    <ul className="divide-y">
      {all.map((code) => (
        <ChoiceRow
          key={code}
          id={`${kind}-${code}`}
          name={nameOf(code)}
          entry={entryOf(draft, kind, code)}
          lockable={false}
          disabled={disabled}
          proposed={proposedFor(kind, code)}
          onValue={(value) => setEntry(kind, code, null, { value })}
          onLock={() => {}}
        />
      ))}
    </ul>
  )
}

/** Regions or schools: the ones set here, and a search to add more. */
function PickedBlock({
  kind,
  searchUrl,
  draft,
  stored,
  disabled,
  setEntry,
  removeEntry,
  proposedFor,
}: BlockProps & { kind: 'region' | 'school'; searchUrl: string }) {
  const t = useT()
  const entries = Object.values(draft).filter((entry) => entry.kind === kind && entry.ref)

  return (
    <div className="grid gap-4">
      {entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t(`console.feature_switches.${kind === 'region' ? 'no_regions' : 'no_schools'}`)}
        </p>
      ) : (
        <ul className="divide-y">
          {entries.map((entry) => {
            const ref = entry.ref as string
            const name = entry.refName ?? ref
            const isNew = !stored[targetId(kind, ref)]
            return (
              <ChoiceRow
                key={ref}
                id={`${kind}-${ref}`}
                name={name}
                entry={entry}
                lockable={kind === 'region'}
                disabled={disabled}
                proposed={proposedFor(kind, ref)}
                onValue={(value) => setEntry(kind, ref, entry.refName, { value })}
                onLock={(locked) => setEntry(kind, ref, entry.refName, { locked })}
                onRemove={isNew ? () => removeEntry(kind, ref) : undefined}
                removeLabel={t('console.feature_switches.remove', { name })}
              />
            )
          })}
        </ul>
      )}
      {!disabled &&
        (kind === 'region' ? (
          <RegionSearch
            url={searchUrl}
            taken={entries.map((entry) => entry.ref as string)}
            onPick={(region, name) => setEntry('region', String(region.id), name, { value: true })}
          />
        ) : (
          <SchoolSearch
            url={searchUrl}
            taken={entries.map((entry) => entry.ref as string)}
            onPick={(school, name) => setEntry('school', String(school.id), name, { value: true })}
          />
        ))}
    </div>
  )
}

function SearchShell({
  label,
  hint,
  query,
  onQuery,
  loading,
  failed,
  empty,
  children,
}: {
  label: string
  hint: string
  query: string
  onQuery: (value: string) => void
  loading: boolean
  failed: boolean
  empty: boolean
  children: ReactNode
}) {
  const t = useT()
  return (
    <div className="grid gap-2">
      <TextField
        label={label}
        hint={hint}
        type="search"
        value={query}
        onChange={(event) => onQuery(event.target.value)}
        autoComplete="off"
      />
      <div aria-live="polite">
        {loading && (
          <p className="text-sm text-muted-foreground">
            {t('console.feature_switches.search_loading')}
          </p>
        )}
        {failed && (
          <p className="text-sm text-destructive">{t('console.feature_switches.search_failed')}</p>
        )}
        {empty && (
          <p className="text-sm text-muted-foreground">
            {t('console.feature_switches.search_empty', { term: query.trim() })}
          </p>
        )}
      </div>
      {children}
    </div>
  )
}

function ResultButton({
  title,
  sub,
  taken,
  onClick,
}: {
  title: string
  sub?: string | null
  taken: boolean
  onClick: () => void
}) {
  const t = useT()
  return (
    <li>
      <button
        type="button"
        disabled={taken}
        onClick={onClick}
        className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="min-w-0">
          <span className="block font-medium break-words">{title}</span>
          {sub && <span className="block text-muted-foreground">{sub}</span>}
        </span>
        {taken ? (
          <span className="shrink-0 text-xs text-muted-foreground">
            {t('console.feature_switches.already_added')}
          </span>
        ) : (
          <Icon name="add" size={18} className="shrink-0 text-primary" />
        )}
      </button>
    </li>
  )
}

function RegionSearch({
  url,
  taken,
  onPick,
}: {
  url: string
  taken: string[]
  onPick: (region: RegionOption, name: string) => void
}) {
  const t = useT()
  const regionText = useRegionText()
  const [query, setQuery] = useState('')
  const { results, failed, loading } = useTargetSearch<RegionOption>(url, 'regions', query)
  return (
    <SearchShell
      label={t('console.feature_switches.region_search')}
      hint={t('console.feature_switches.region_search_hint')}
      query={query}
      onQuery={setQuery}
      loading={loading}
      failed={failed}
      empty={!failed && results?.length === 0}
    >
      {results && results.length > 0 && (
        <ul className="grid gap-0.5 rounded-xl border bg-card p-1">
          {results.map((region) => {
            const name = regionText(region)
            return (
              <ResultButton
                key={region.id}
                title={name}
                taken={taken.includes(String(region.id))}
                onClick={() => {
                  onPick(region, name)
                  setQuery('')
                }}
              />
            )
          })}
        </ul>
      )}
    </SearchShell>
  )
}

function SchoolSearch({
  url,
  taken,
  onPick,
}: {
  url: string
  taken: string[]
  onPick: (school: SchoolOption, name: string) => void
}) {
  const t = useT()
  const [query, setQuery] = useState('')
  const { results, failed, loading } = useTargetSearch<SchoolOption>(url, 'schools', query)
  return (
    <SearchShell
      label={t('console.feature_switches.school_search')}
      hint={t('console.feature_switches.school_search_hint')}
      query={query}
      onQuery={setQuery}
      loading={loading}
      failed={failed}
      empty={!failed && results?.length === 0}
    >
      {results && results.length > 0 && (
        <ul className="grid gap-0.5 rounded-xl border bg-card p-1">
          {results.map((school) => (
            <ResultButton
              key={school.id}
              title={school.name}
              sub={
                [
                  school.npsn ? t('console.feature_switches.npsn', { npsn: school.npsn }) : null,
                  school.regionName,
                ]
                  .filter(Boolean)
                  .join(' · ') || null
              }
              taken={taken.includes(String(school.id))}
              onClick={() => {
                onPick(school, school.name)
                setQuery('')
              }}
            />
          ))}
        </ul>
      )}
    </SearchShell>
  )
}

/** Bertahap: set or not, then the percent by slider or number. */
function RolloutBlock({ draft, stored, disabled, setEntry, proposedFor }: BlockProps) {
  const t = useT()
  const proposedText = useProposedText()
  const entry = entryOf(draft, 'rollout', null)
  const set = entry.value !== null
  const percent = typeof entry.value === 'number' ? entry.value : 0
  const storedPercent = stored.rollout?.value
  const proposed = proposedFor('rollout', null)
  const setPercent = (value: number) =>
    setEntry('rollout', null, null, { value: clampPercent(value) })

  return (
    <div className="grid gap-4">
      {proposed && (
        <StatusChip tone="warning" icon className="justify-self-start">
          {proposedText(proposed)}
        </StatusChip>
      )}
      <label
        htmlFor="rollout-set"
        className={cn(
          'inline-flex min-h-11 items-center gap-2 text-sm font-medium',
          disabled ? 'cursor-not-allowed text-muted-foreground' : 'cursor-pointer'
        )}
      >
        <Checkbox
          id="rollout-set"
          checked={set}
          disabled={disabled}
          onCheckedChange={(value) =>
            setEntry('rollout', null, null, {
              value:
                value === true ? (typeof storedPercent === 'number' ? storedPercent : 0) : null,
            })
          }
        />
        {t('console.feature_switches.rollout_set')}
      </label>
      {set ? (
        <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
          <div className="grid gap-3">
            <p className="text-sm font-semibold" id="rollout-label">
              {t('console.feature_switches.rollout_label')}
            </p>
            <Slider
              value={[percent]}
              min={0}
              max={100}
              step={1}
              disabled={disabled}
              thumbLabel={t('console.feature_switches.rollout_label')}
              onValueChange={([value]) => setPercent(value ?? 0)}
            />
            <p className="text-sm text-muted-foreground tabular-nums">
              {t('console.feature_switches.rollout_value', { count: formatNumber(percent) })}
            </p>
          </div>
          <TextField
            label={t('console.feature_switches.rollout_number')}
            type="number"
            inputMode="numeric"
            min={0}
            max={100}
            step={1}
            value={String(percent)}
            disabled={disabled}
            onChange={(event) => setPercent(Number(event.target.value))}
            className="w-28 tabular-nums"
          />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">
          {t('console.feature_switches.rollout_none')}
        </p>
      )}
    </div>
  )
}

/* ----------------------------------------------------------------------
 * Matikan darurat
 * -------------------------------------------------------------------- */

/**
 * Tier 4 (admin-panel.md §11): a dialog with "Batal" focused, no form
 * so Enter does not confirm; the Pemilik types an authenticator code
 * and it applies at once, staff send an urgent usulan.
 */
function EmergencyOff({
  feature,
  label,
  owner,
  twoFactor,
  blocked,
}: {
  feature: FeatureDetail
  label: string
  owner: boolean
  twoFactor: boolean
  blocked: boolean
}) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [sending, setSending] = useState(false)
  const already = feature.summary.kind === 'emergency_off'
  const ownerBlocked = owner && !twoFactor

  if (already) {
    return (
      <StatusChip tone="destructive" icon="emergency-off" className="self-center">
        {t('console.feature_switches.emergency.already')}
      </StatusChip>
    )
  }

  const confirm = () =>
    router.post(`${featurePath(feature.name)}/darurat`, owner ? { code: code.trim() } : {}, {
      preserveScroll: true,
      onStart: () => setSending(true),
      onFinish: () => setSending(false),
      onSuccess: () => {
        setOpen(false)
        setCode('')
      },
      onError: (errors) => setError(errors.code ?? Object.values(errors)[0]),
    })

  return (
    <>
      <Button
        type="button"
        variant="destructive-outline"
        disabled={blocked}
        onClick={() => {
          setError(undefined)
          setOpen(true)
        }}
      >
        <Icon name="emergency-off" size={18} />
        {t('console.feature_switches.emergency.button')}
      </Button>
      <ResponsiveDialog
        open={open}
        onOpenChange={(next) => !sending && setOpen(next)}
        role="alertdialog"
        title={t('console.feature_switches.emergency.title', { name: label })}
        description={
          owner
            ? t('console.feature_switches.emergency.body_owner')
            : t('console.feature_switches.emergency.body_staff')
        }
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              autoFocus
              disabled={sending}
              onClick={() => setOpen(false)}
            >
              {t('common.actions.cancel')}
            </Button>
            <Button
              type="button"
              variant="destructive"
              loading={sending}
              disabled={ownerBlocked || (owner && code.trim().length < 6)}
              onClick={confirm}
            >
              {owner
                ? t('console.feature_switches.emergency.confirm_owner')
                : t('console.feature_switches.emergency.confirm_staff')}
            </Button>
          </>
        }
      >
        <div className="grid gap-3 px-4 sm:px-0">
          {owner ? (
            ownerBlocked ? (
              <Alert variant="warning">
                <AlertDescription>
                  {t('console.feature_switches.emergency.two_factor_missing')}
                </AlertDescription>
                <AlertActions>
                  <Button asChild variant="outline" size="sm">
                    <Link href={TWO_FACTOR}>{t('configuration.approvals.two_factor_link')}</Link>
                  </Button>
                </AlertActions>
              </Alert>
            ) : (
              <TextField
                label={t('configuration.summary.code')}
                hint={t('configuration.summary.code_help')}
                name="code"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={7}
                value={code}
                onChange={(event) => setCode(event.target.value)}
                // Enter must not confirm a tier 4 action.
                onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}
                disabled={sending}
                error={error}
                className="max-w-48 text-lg tracking-[0.3em] tabular-nums"
              />
            )
          ) : (
            <>
              <p className="text-sm text-muted-foreground">
                {t('console.feature_switches.emergency.staff_note')}
              </p>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </>
          )}
        </div>
      </ResponsiveDialog>
    </>
  )
}
