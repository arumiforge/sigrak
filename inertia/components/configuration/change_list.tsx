import type { ComponentProps, ReactNode } from 'react'
import { usePage } from '@inertiajs/react'
import { rolePowerOf, type RolePower } from '~/components/configuration/access_draft'
import {
  ScopeLines,
  useStaffScopeLabel,
  useStaffScopeValues,
  type StaffScope,
} from '~/components/configuration/staff_scope_parts'
import { isSchoolTemplateKey } from '~/components/configuration/print_draft'
import { SchoolTemplateDiff } from '~/components/configuration/print_parts'
import { isTermKey } from '~/components/configuration/term_draft'
import { useSchoolRolePowerWords } from '~/components/configuration/school_role_power_parts'
import { TemplateBodyDiff, useTemplateItemWords } from '~/components/configuration/template_parts'
import { useTermLabel } from '~/components/configuration/term_parts'
import {
  useFormatSettingValue,
  type SettingTypeView,
} from '~/components/configuration/value_editor'
import { Icon } from '~/components/icon'
import { StatusChip, type StatusTone } from '~/components/patterns/status_chip'
import { formatNumber, formatTime, toJakartaDate } from '~/lib/format'
import { formatDate } from '~/lib/dates'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * Shared parts of the change flow (RS-73 part b, configuration-model
 * §7, §8): one setting change as "old → next" with its scope, and one
 * usulan perubahan as a card for Persetujuan (console and school).
 */

export type SettingValue =
  boolean | number | string | null | SettingValue[] | { [field: string]: SettingValue }

export type Target =
  | { level: 'global' }
  | { level: 'province' | 'regency' | 'district'; regionId: number }
  | { level: 'school'; schoolId: number }

/**
 * What an item changes: a setting, a feature switch (D-576), a Peran
 * cell (D-578), a cell of a school's Peran sekolah
 * (`school_role_power`, key `<role>:<power>`, D-690), the scope of one
 * staff member's role (D-580), a UI text override (`text`, key the
 * lang key, D-581) or a template (`template`, key the template key: a message, D-585, a print frame part
 * or a school's letterhead and signers, D-586).
 */
export type ItemSubject =
  'setting' | 'feature' | 'role_power' | 'school_role_power' | 'staff_scope' | 'text' | 'template'

export type { RolePower } from '~/components/configuration/access_draft'
export type { StaffScope } from '~/components/configuration/staff_scope_parts'

/**
 * A switch item's target as the controllers send it: `ref` is the plan
 * or level code, the region or school id, or null (global, rollout);
 * `refName` is the region's or school's name, else null.
 */
export type FeatureTarget = {
  kind: 'global' | 'plan' | 'level' | 'region' | 'school' | 'rollout'
  ref: string | null
  refName: string | null
}

export type RequestStatus =
  | 'pending_principal'
  | 'pending_owner'
  | 'approved'
  | 'scheduled'
  | 'applied'
  | 'rejected'
  | 'withdrawn'
  | 'stale'
  | 'superseded'
  | 'failed'

/** `RequestView` of app/configuration/changes.ts. */
export type ChangeRequest = {
  id: number
  status: RequestStatus | string
  origin: string
  reason: string | null
  decisionNote: string | null
  proposedByStaffId: number | null
  proposedByName: string | null
  createdAt: string
  appliedAt: string | null
  /** Jadwalkan (§10): when the change applies, ISO. */
  startsAt?: string | null
  /** A restore (§9): the version it brings back. */
  restoreOfVersionId?: number | null
  schools: number
  /** Console only (D-592): the type of the usulan (Pengaturan, Sakelar fitur, …). */
  kind?: RequestKind
  /** Console only: a Darurat usulan, pinned on top of Menunggu. */
  urgent?: boolean
  /** Console only: where it applies ("Nasional", a region or school name; null for several). */
  context?: { level: 'global' | 'region' | 'school' | 'mixed'; name: string | null }
  /** Console only: opaque, changes when any item's current version changes. */
  fingerprint?: string
  /**
   * Console only (RS-88, D-594): the school that sent it, for Pemilik's
   * Terjadwal rows of `origin = 'school'`; null for console rows.
   */
  school?: { id: number; name: string } | null
  /** An area-approved layer proposal waiting for Pemilik (§7.1); it has no items. */
  layer?: {
    publicId: string
    domain: string
    action: string
    label: string | null
    regionName: string | null
    areaApproverName: string | null
    proposalStatus: string
  } | null
  items: {
    key: string
    subject: ItemSubject
    target: Target
    /** Set for a switch item (`subject: 'feature'`), else null. */
    featureTarget: FeatureTarget | null
    /** Set for a role power item (`subject: 'role_power'`). */
    rolePower?: RolePower | null
    /** Set for a staff scope item (`subject: 'staff_scope'`). */
    staffScope?: StaffScope | null
    /** A template item's name as a lang key (`subject: 'template'`, D-585). */
    templateName?: string | null
    /** The code default of a Peran sekolah cell (`subject: 'school_role_power'`), for "Bawaan (…)". */
    defaultScope?: string | null
    old: SettingValue
    next: SettingValue | null
    clears: boolean
    locked: boolean
    moved: boolean
    /** Console only: false when the stored value can no longer be read, so the usulan cannot be applied. */
    readable?: boolean
    /** Console only: the value now, masked like `old`, sent only when `moved` (D-592). */
    current?: SettingValue | null
    /** A setting item's registry type, to word its values ("Senin, Selasa"); absent on older servers. */
    type?: SettingTypeView | null
  }[]
}

/** `RequestView.kind` (D-592). */
export type RequestKind =
  'setting' | 'feature' | 'text' | 'template' | 'role' | 'package' | 'layer' | 'mixed'

const statusTone: Record<RequestStatus, StatusTone> = {
  pending_principal: 'info',
  pending_owner: 'info',
  approved: 'primary',
  scheduled: 'primary',
  applied: 'success',
  rejected: 'destructive',
  withdrawn: 'neutral',
  stale: 'warning',
  superseded: 'neutral',
  failed: 'destructive',
}

/** A value as text: Aktif/Nonaktif, Kosong, "30 hari", 1.234, or plain text. */
export function useFormatValue() {
  const t = useT()
  return (value: SettingValue | undefined, type?: string): string => {
    if (value === null || value === undefined || value === '') return t('configuration.value.empty')
    if (typeof value === 'boolean') return t(`configuration.value.${value ? 'on' : 'off'}`)
    if (typeof value === 'number') {
      if (type === 'duration_days')
        return t('configuration.value.days', { count: formatNumber(value) })
      return formatNumber(value)
    }
    if (typeof value === 'string') return value
    return JSON.stringify(value)
  }
}

/** "25 November 2026, 07.30 WIB" for an ISO instant. */
export function useFormatWhen() {
  const t = useT()
  return (iso: string) =>
    t('configuration.approvals.when', {
      date: formatDate(toJakartaDate(iso)),
      time: formatTime(iso),
    })
}

/** The setting's name from `settings.<key>.label`, or the key while it has none. */
export function useSettingLabel() {
  const t = useT()
  return (key: string) => t(`settings.${key}.label`)
}

/**
 * An item's name: a setting's `settings.<key>.label`, a switch's
 * `<key>.label` (the key is `features.<name>`, so `features.<name>.label`),
 * a role power's "Peran Admin: Kelola data sekolah" from `staff.roles.*`
 * and `staff.abilities.*`, a Peran sekolah cell's "Hak Guru piket:
 * Izin: lihat" from its key, a staff scope's "Cakupan Admin — Budi",
 * a text override's "Teks: nav.console.home" (the bare key where the
 * `texts` messages are not loaded), a template's "Templat: <name>" from
 * its `templateName`.
 */
export function useItemLabel() {
  const t = useT()
  const textWords = useTextItemWords()
  const templateWords = useTemplateItemWords()
  const settingLabel = useSettingLabel()
  const staffScopeLabel = useStaffScopeLabel()
  const schoolPowerWords = useSchoolRolePowerWords()
  return (
    key: string,
    subject: ItemSubject = 'setting',
    rolePower?: RolePower | null,
    staffScope?: StaffScope | null,
    templateName?: string | null
  ) => {
    if (subject === 'feature') return t(`${key}.label`)
    if (subject === 'text') return textWords.label(key)
    if (subject === 'template') return templateWords.label(key, templateName)
    if (subject === 'staff_scope') return staffScopeLabel(key, staffScope)
    if (subject === 'school_role_power') return schoolPowerWords.label(key)
    if (subject === 'role_power') {
      const cell = rolePowerOf(key, rolePower)
      if (!cell) return key
      return t('configuration.role_power.label', {
        role: t(`staff.roles.${cell.role}`),
        ability: t(`staff.abilities.${cell.ability}`),
      })
    }
    return settingLabel(key)
  }
}

/**
 * Words of a text override item (D-581, RS-75 part b): its name, the
 * default text standing in for "no override" and the reset. Pages that
 * do not load the `texts` messages fall back to the key and the
 * general words.
 */
export function useTextItemWords() {
  const t = useT()
  const { messages } = usePage().props
  const has = (key: string) => messages[key] !== undefined
  const termLabel = useTermLabel()
  return {
    /** A school term reads "Istilah: Sebutan wali kelas (SD)" (D-584); other texts "Teks: <key>". */
    label: (key: string) => {
      const term = isTermKey(key) ? termLabel(key) : null
      if (term) return t('texts.school_terms.item_label', { name: term })
      return has('texts.item.label') ? t('texts.item.label', { key }) : key
    },
    /** The value side of "no override": the lang-file text is read. */
    unset: () =>
      has('texts.item.default') ? t('texts.item.default') : t('configuration.value.empty'),
    cleared: () =>
      has('texts.item.cleared') ? t('texts.item.cleared') : t('configuration.summary.cleared'),
  }
}

/**
 * Where an item applies, in words: a setting's scope ("Semua sekolah",
 * "Kecamatan"), or a switch's target kind with its ref ("Paket: Guru",
 * "Jenjang: SD", "Bertahap"). Plan and level codes get their names,
 * a region or school its `refName`; anything else shows as it is.
 */
export function useTargetText() {
  const t = useT()
  const { messages } = usePage().props
  const named = (key: string, fallback: string) => (messages[key] ? t(key) : fallback)
  return (target: Target, featureTarget?: FeatureTarget | null): string => {
    if (!featureTarget) return t(`configuration.scope.${target.level}`)
    const kind = t(`configuration.feature_target.${featureTarget.kind}`)
    const { ref, refName } = featureTarget
    if (refName) return t('configuration.feature_target.with_ref', { kind, ref: refName })
    if (ref === null || ref === '') return kind
    const refText =
      featureTarget.kind === 'plan'
        ? named(`configuration.feature_target.plans.${ref}`, ref)
        : featureTarget.kind === 'level'
          ? named(`console.levels.${ref}`, ref.toUpperCase())
          : ref
    return t('configuration.feature_target.with_ref', { kind, ref: refText })
  }
}

export function RequestStatusChip({ status }: { status: string }) {
  const t = useT()
  const tone = statusTone[status as RequestStatus] ?? 'neutral'
  return (
    <StatusChip tone={tone} icon={tone !== 'neutral' && tone !== 'primary'}>
      {t(`configuration.status.${status}`)}
    </StatusChip>
  )
}

/**
 * One setting change: name, scope, old → next (the arrow is read as
 * "Menjadi"), and the notes under it.
 */
export function ChangeRow({
  settingKey,
  subject = 'setting',
  target,
  featureTarget = null,
  rolePower = null,
  staffScope = null,
  templateName = null,
  defaultScope = null,
  current,
  next,
  type,
  clears,
  locked,
  notes,
  formatValue,
}: {
  settingKey: string
  /** A switch item is named by `features.<name>.label` and shows its target. */
  subject?: ItemSubject
  target: Target
  featureTarget?: FeatureTarget | null
  /** A role power item is named "Peran Admin: Kelola data sekolah" and reads Diberi or Dicabut. */
  rolePower?: RolePower | null
  /** A staff scope item is named "Cakupan Admin — Budi" and shows the scope line by line. */
  staffScope?: StaffScope | null
  /** A template item is named by this lang key and shows the texts that changed (D-585). */
  templateName?: string | null
  /** A Peran sekolah cell's code default, for "Bawaan (…)" (D-690). */
  defaultScope?: string | null
  current: SettingValue
  next: SettingValue | null
  type?: string
  clears: boolean
  locked: boolean
  /** Extra lines under the change (source, warnings). */
  notes?: ReactNode
  /** Value text by the full type (value_editor's useFormatSettingValue); else by `type`. */
  formatValue?: (value: SettingValue) => string
}) {
  const t = useT()
  const formatByKind = useFormatValue()
  const rollout = featureTarget?.kind === 'rollout'
  const switchItem = subject === 'feature'
  const powerItem = subject === 'role_power'
  const schoolPowerItem = subject === 'school_role_power'
  const schoolPowerWords = useSchoolRolePowerWords()
  const textItem = subject === 'text'
  const textWords = useTextItemWords()
  // A switch target reads like the Sakelar fitur page: Aktif, Mati, Tidak diatur.
  const format = (value: SettingValue | null, kind?: string) =>
    schoolPowerItem
      ? schoolPowerWords.value(value, defaultScope)
      : powerItem && typeof value === 'boolean'
        ? t(`configuration.role_power.${value ? 'granted' : 'revoked'}`)
        : rollout && typeof value === 'number'
          ? t('configuration.value.percent', { count: formatNumber(value) })
          : textItem && (value === null || value === undefined || value === '')
            ? textWords.unset()
            : switchItem && (value === null || value === undefined)
              ? t('configuration.value.feature_unset')
              : switchItem && value === false
                ? t('configuration.value.feature_off')
                : formatValue
                  ? formatValue(value)
                  : formatByKind(value, kind)
  const label = useItemLabel()
  const targetText = useTargetText()
  const staffScopeValues = useStaffScopeValues()
  const feature = subject === 'feature'
  const scopeItem = subject === 'staff_scope'
  const scopeLines = scopeItem ? staffScopeValues(settingKey, current, next, staffScope) : null
  return (
    <li className="space-y-2 py-3 first:pt-0 last:pb-0" data-testid={`change-${settingKey}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <p className="font-semibold break-words">
          {label(settingKey, subject, rolePower, staffScope, templateName)}
        </p>
        <p className="text-sm break-words text-muted-foreground" data-testid="change-target">
          <span className="sr-only">{t('configuration.summary.scope')}: </span>
          {powerItem
            ? t('configuration.role_power.scope')
            : scopeItem
              ? t('configuration.staff_scope.scope')
              : targetText(target, feature ? featureTarget : null)}
        </p>
      </div>
      {subject === 'template' && isSchoolTemplateKey(settingKey) ? (
        <SchoolTemplateDiff
          templateKey={settingKey}
          old={current}
          next={next}
          clears={clears}
          oldLabel={t('configuration.summary.current')}
          nextLabel={t('configuration.summary.next')}
        />
      ) : subject === 'template' ? (
        <TemplateBodyDiff
          old={current}
          next={next}
          clears={clears}
          oldLabel={t('configuration.summary.current')}
          nextLabel={t('configuration.summary.next')}
        />
      ) : (
        <p
          className={cn(
            'flex flex-wrap items-center gap-2 text-sm',
            textItem && 'whitespace-pre-line'
          )}
        >
          <span className="rounded-md border bg-muted px-2 py-1 break-words text-muted-foreground">
            <span className="sr-only">{t('configuration.summary.current')}: </span>
            {scopeLines?.old ? <ScopeLines lines={scopeLines.old} /> : format(current, type)}
          </span>
          <Icon name="arrow-right" size={16} className="text-muted-foreground" />
          <span className="rounded-md border border-primary/30 bg-accent px-2 py-1 font-semibold break-words text-primary">
            <span className="sr-only">{t('configuration.summary.next')}: </span>
            {clears ? (
              textItem ? (
                textWords.cleared()
              ) : schoolPowerItem ? (
                schoolPowerWords.cleared(defaultScope)
              ) : (
                t(
                  feature
                    ? 'configuration.summary.feature_cleared'
                    : 'configuration.summary.cleared'
                )
              )
            ) : scopeLines?.next ? (
              <ScopeLines lines={scopeLines.next} />
            ) : (
              format(next, type)
            )}
          </span>
        </p>
      )}
      {(locked || notes) && (
        <div className="space-y-1 text-sm text-muted-foreground">
          {locked && (
            <p className="flex items-center gap-1.5">
              <Icon name="lock" size={14} />
              {t('configuration.summary.locked')}
            </p>
          )}
          {notes}
        </div>
      )}
    </li>
  )
}

/** A warning line under a change (env wins, value moved). */
export function ChangeWarning({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-1.5 rounded-md border border-warning/35 bg-warning-soft px-2.5 py-1.5 text-warning">
      <Icon name="warning" size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

/**
 * A request row worded by the setting's own type and choices ("Senin,
 * Selasa", "07.30", the enum's labels) when the type is known; else the
 * plain row.
 */
function TypedChangeRow({
  settingType,
  ...props
}: ComponentProps<typeof ChangeRow> & { settingType?: SettingTypeView | null }) {
  const format = useFormatSettingValue(props.settingKey)
  if (!settingType) return <ChangeRow {...props} />
  return <ChangeRow {...props} formatValue={(value) => format(value, settingType)} />
}

/**
 * One usulan perubahan in Persetujuan: status, proposer, time, reason,
 * schools affected, every item old → next, and the decision note. A
 * scheduled change shows when it applies, a restore the version it
 * brings back, and a layer request (no items) the area proposal.
 * `select` puts a checkbox in front (Pemilik's batch); `actions` sit
 * at the bottom.
 */
export function RequestCard({
  request,
  select,
  actions,
  typeOf,
}: {
  request: ChangeRequest
  select?: ReactNode
  actions?: ReactNode
  /** A setting's type when the item does not carry one (the page knows its settings). */
  typeOf?: (key: string) => SettingTypeView | undefined
}) {
  const t = useT()
  const when = useFormatWhen()
  return (
    <article
      id={`usulan-${request.id}`}
      aria-labelledby={`request-${request.id}-title`}
      className="scroll-mt-24 rounded-xl border bg-card p-4 shadow-xs sm:p-5"
      data-testid={`request-${request.id}`}
    >
      <div className="flex gap-3">
        {select && <div className="pt-0.5">{select}</div>}
        <div className="min-w-0 flex-1 space-y-3">
          <header className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 id={`request-${request.id}-title`} className="font-bold">
                {t('configuration.approvals.request', { id: request.id })}
              </h3>
              <p className="text-sm text-muted-foreground">
                {request.proposedByName
                  ? t('configuration.approvals.proposed_by', { name: request.proposedByName })
                  : t('configuration.approvals.proposer_unknown')}
                {' · '}
                {when(request.createdAt)}
              </p>
            </div>
            <RequestStatusChip status={request.status} />
          </header>

          {request.startsAt && (
            <p
              className="flex items-center gap-1.5 text-sm font-semibold"
              data-testid={`starts-at-${request.id}`}
            >
              <Icon name="calendar" size={16} className="shrink-0 text-muted-foreground" />
              {t('configuration.approvals.starts_at', { when: when(request.startsAt) })}
            </p>
          )}
          {request.restoreOfVersionId && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Icon name="undo" size={16} className="shrink-0" />
              {t('configuration.approvals.restore_of', { id: request.restoreOfVersionId })}
            </p>
          )}
          {request.reason && (
            <p className="text-sm break-words">
              {t('configuration.approvals.reason', { reason: request.reason })}
            </p>
          )}
          {request.schools > 0 && (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <Icon name="school" size={16} />
              {t('configuration.summary.schools', { count: formatNumber(request.schools) })}
            </p>
          )}

          {request.layer && (
            <div
              className="space-y-1 rounded-lg border bg-background px-3 py-3 text-sm"
              data-testid={`layer-${request.id}`}
            >
              <p className="font-semibold break-words">
                {t('configuration.approvals.layer_title', {
                  label: request.layer.label ?? request.layer.publicId,
                })}
              </p>
              {request.layer.regionName && (
                <p className="text-muted-foreground break-words">
                  {t('configuration.approvals.layer_region', { name: request.layer.regionName })}
                </p>
              )}
              {request.layer.areaApproverName && (
                <p className="text-muted-foreground break-words">
                  {t('configuration.approvals.layer_area_approver', {
                    name: request.layer.areaApproverName,
                  })}
                </p>
              )}
            </div>
          )}

          {request.items.length > 0 && (
            <ul className="divide-y rounded-lg border bg-background px-3 py-3">
              {request.items.map((item, index) => (
                <TypedChangeRow
                  key={`${item.key}-${index}`}
                  settingType={
                    (item.subject ?? 'setting') === 'setting'
                      ? (item.type ?? typeOf?.(item.key))
                      : undefined
                  }
                  settingKey={item.key}
                  subject={item.subject}
                  target={item.target}
                  featureTarget={item.featureTarget}
                  rolePower={item.rolePower}
                  staffScope={item.staffScope}
                  templateName={item.templateName}
                  defaultScope={item.defaultScope}
                  current={item.old}
                  next={item.next}
                  clears={item.clears}
                  locked={item.locked}
                  notes={
                    item.moved ? (
                      <ChangeWarning>{t('configuration.approvals.moved')}</ChangeWarning>
                    ) : undefined
                  }
                />
              ))}
            </ul>
          )}

          {request.decisionNote && (
            <p className="text-sm break-words text-muted-foreground">
              {t('configuration.approvals.decision_note', { note: request.decisionNote })}
            </p>
          )}
          {request.appliedAt && (
            <p className="text-sm text-muted-foreground">
              {t('configuration.approvals.applied_at', { when: when(request.appliedAt) })}
            </p>
          )}
          {actions && <div className="flex flex-wrap gap-2 pt-1">{actions}</div>}
        </div>
      </div>
    </article>
  )
}
