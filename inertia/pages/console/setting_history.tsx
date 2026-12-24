import { Form, Link, usePage } from '@inertiajs/react'
import { useState } from 'react'
import {
  useFormatValue,
  useFormatWhen,
  useItemLabel,
  useTargetText,
  useTextItemWords,
  type FeatureTarget,
  type ItemSubject,
  type RolePower,
  type SettingValue,
  type StaffScope,
} from '~/components/configuration/change_list'
import {
  ScopeLines,
  useStaffScopeLabel,
  useStaffScopeValues,
} from '~/components/configuration/staff_scope_parts'
import { useSchoolRolePowerWords } from '~/components/configuration/school_role_power_parts'
import { staffScopeKeyOf } from '~/components/configuration/staff_scope_draft'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { Button } from '~/components/ui/button'
import { historyHref } from '~/components/configuration/feature_draft'
import { TemplateBodyDiff } from '~/components/configuration/template_parts'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { useMayOpenApprovals } from '~/lib/use_approvals_gate'
import { cn } from '~/lib/utils'

type Level = 'global' | 'province' | 'regency' | 'district' | 'school'

/** `VersionView` of app/configuration/history.ts, as the controller shows it. */
type Version = {
  id: number
  key: string
  /**
   * The audit key (`trial.default_days @ global`); the page shows
   * `settings.<key>.label`, or `features.<name>.label` for a switch.
   */
  label: string
  /** A setting, a switch target (D-577) or a Peran cell (D-578); missing means a setting. */
  subject?: ItemSubject
  /** A switch version's target (`subject: 'feature'`), else null. */
  featureTarget?: FeatureTarget | null
  /** A role power version's cell (`subject: 'role_power'`), else null. */
  rolePower?: RolePower | null
  /** A staff scope version's person, role and named scope (D-580), else null. */
  staffScope?: StaffScope | null
  /** A template version's name as a lang key (`subject: 'template'`, D-585), else absent. */
  templateName?: string | null
  /** The code default of a Peran sekolah cell (`subject: 'school_role_power'`, D-690), else absent. */
  defaultScope?: string | null
  target: { level: Level | string; schoolId?: number; regionId?: number }
  scopeName: string | null
  version: number
  value: SettingValue | null
  oldValue: SettingValue | null
  cleared: boolean
  locked: boolean
  secret: boolean
  actorName: string | null
  approverName: string | null
  changeRequestId: number | null
  createdAt: string
  restorable: boolean
}

type Props = {
  versions: Version[]
  page: number
  hasMore: boolean
  /** The key filter. React keeps a `key` prop to itself, so it is read from the page props. */
  key: string | null
  /** What the page lists: settings, switches or Peran cells (missing means settings). */
  subject?: ItemSubject
  can: { restore: boolean }
}

const PATH = '/pengaturan/riwayat'

function pageHref(page: number, key: string | null, subject?: ItemSubject) {
  return historyHref(key, subject, page)
}

/**
 * Konsol /pengaturan/riwayat (RS-73 part d, configuration-model §9):
 * every applied version, newest first. "Pulihkan" turns one version, or
 * every version of one change, into a draft that goes through the same
 * Ringkasan and approval; it writes a new version and history stays.
 * A secret is never restored. Restore needs `settings.manage` or Pemilik.
 */
export default function SettingHistory({ versions, page, hasMore, subject, can }: Props) {
  const t = useT()
  const mayOpenApprovals = useMayOpenApprovals()
  const key = (usePage().props as unknown as Pick<Props, 'key'>).key ?? null
  const format = useFormatValue()
  const when = useFormatWhen()
  const itemLabel = useItemLabel()
  const textWords = useTextItemWords()
  const targetText = useTargetText()
  const schoolPowerWords = useSchoolRolePowerWords()
  const staffScopeValues = useStaffScopeValues()
  // The Peran list (`subject=role_power`) reads about roles and keeps its subject in the filter.
  const powerList = subject === 'role_power'
  // The schools' own cells of Peran sekolah (`subject=school_role_power`, D-690), likewise.
  const schoolPowerList = subject === 'school_role_power'
  // A staff scope list (`subject=staff_scope`, from Staf) names the scope and leads back to the person.
  const scopeList = subject === 'staff_scope'
  // The text list (`subject=text`, from Teks dan istilah) keeps its subject and leads back there.
  const textList = subject === 'text'
  // The template list (`subject=template`, from Templat) likewise leads back to Templat.
  const templateList = subject === 'template'
  const staffScopeLabel = useStaffScopeLabel()
  const percent = (value: SettingValue | null) =>
    t('configuration.value.percent', { count: formatNumber(value as number) })

  // "Pulihkan seluruh perubahan ini" once per change, on its newest row.
  const firstOfRequest = new Set<number>()
  const seen = new Set<number>()
  for (const version of versions) {
    if (version.changeRequestId === null || seen.has(version.changeRequestId)) continue
    seen.add(version.changeRequestId)
    firstOfRequest.add(version.id)
  }

  const keys = [...new Set([...(key ? [key] : []), ...versions.map((version) => version.key)])]
  // A key is labelled as a switch or a Peran cell when its versions are of that subject.
  const subjectByKey = new Map<string, ItemSubject>()
  for (const version of versions) {
    if (version.subject && version.subject !== 'setting') {
      subjectByKey.set(version.key, version.subject)
    }
  }
  if (key && subject && subject !== 'setting') subjectByKey.set(key, subject)
  const subjectOfKey = (option: string): ItemSubject => subjectByKey.get(option) ?? 'setting'
  // A template key is named with the `templateName` its versions carry.
  const templateNameByKey = new Map<string, string>()
  for (const version of versions) {
    if (version.templateName) templateNameByKey.set(version.key, version.templateName)
  }
  // A staff scope key is named with the person's name its versions carry.
  const staffScopeByKey = new Map<string, StaffScope>()
  for (const version of versions) {
    if (version.staffScope) staffScopeByKey.set(version.key, version.staffScope)
  }
  // The staff member and role the list is filtered to, with the name its versions carry.
  const scopeOfKey = scopeList && key ? staffScopeKeyOf(key, staffScopeByKey.get(key)) : null
  const scopeName = key ? staffScopeByKey.get(key)?.staffName : undefined
  const textKey = (setting: string, power: string, staffScope: string, schoolPower: string) =>
    scopeList ? staffScope : powerList ? power : schoolPowerList ? schoolPower : setting

  // The filter sends `subject` with a switch or Peran key, so the server reads it as one.
  const [selectedKey, setSelectedKey] = useState(key ?? '')
  const [keyBase, setKeyBase] = useState(key)
  if (keyBase !== key) {
    setKeyBase(key)
    setSelectedKey(key ?? '')
  }

  function scope(version: Version) {
    if (version.subject === 'feature' && version.featureTarget) {
      return targetText({ level: 'global' }, version.featureTarget)
    }
    if (version.subject === 'role_power') return t('configuration.role_power.scope')
    if (version.subject === 'staff_scope') return t('configuration.staff_scope.scope')
    const level = t(`configuration.scope.${version.target.level}`)
    return version.scopeName ? `${level}: ${version.scopeName}` : level
  }

  /** A staff scope's old and new scope, line by line; null sides show as usual. */
  function scopeLinesOf(version: Version) {
    if (version.subject !== 'staff_scope') return null
    return staffScopeValues(version.key, version.oldValue, version.value, version.staffScope)
  }

  /** A rollout target's value is a percent ("25%"); no text override reads "Teks bawaan"; everything else as usual. */
  function valueText(version: Version, value: SettingValue | null) {
    if (version.subject === 'text' && (value === null || value === '')) return textWords.unset()
    if (version.subject === 'school_role_power') {
      return schoolPowerWords.value(value, version.defaultScope)
    }
    if (version.subject === 'role_power' && typeof value === 'boolean') {
      return t(`configuration.role_power.${value ? 'granted' : 'revoked'}`)
    }
    return version.featureTarget?.kind === 'rollout' && typeof value === 'number'
      ? percent(value)
      : format(value)
  }

  const columns: DataColumn<Version>[] = [
    {
      id: 'setting',
      header: t(
        textKey(
          'configuration.history.setting',
          'configuration.history.power',
          'staff.scope_history.column',
          'configuration.history.school_power'
        )
      ),
      primary: true,
      cell: (version) => (
        <span className="break-words">
          <span className="font-semibold">
            {itemLabel(
              version.key,
              version.subject,
              version.rolePower,
              version.staffScope,
              version.templateName
            )}
          </span>{' '}
          <span className="text-muted-foreground tabular-nums">
            · {t('configuration.history.version', { version: formatNumber(version.version) })}
          </span>
        </span>
      ),
    },
    {
      id: 'scope',
      header: t('configuration.history.scope'),
      cell: (version) => <span className="break-words">{scope(version)}</span>,
    },
    {
      id: 'change',
      header: t('configuration.history.change'),
      size: 320,
      cell: (version) => {
        const scopeLines = scopeLinesOf(version)
        if (version.subject === 'template') {
          return (
            <TemplateBodyDiff
              old={version.oldValue}
              next={version.value}
              clears={version.cleared}
              oldLabel={t('configuration.history.old')}
              nextLabel={t('configuration.history.new')}
            />
          )
        }
        return (
          <div className="space-y-1">
            <p
              className={cn(
                'flex flex-wrap items-center gap-2 text-sm',
                version.subject === 'text' && 'whitespace-pre-line'
              )}
            >
              <span className="max-w-full rounded-md border bg-muted px-2 py-1 break-words text-muted-foreground">
                <span className="sr-only">{t('configuration.history.old')}: </span>
                {scopeLines?.old ? (
                  <ScopeLines lines={scopeLines.old} />
                ) : (
                  valueText(version, version.oldValue)
                )}
              </span>
              <Icon name="arrow-right" size={16} className="shrink-0 text-muted-foreground" />
              <span className="max-w-full rounded-md border border-primary/30 bg-accent px-2 py-1 font-semibold break-words text-primary">
                <span className="sr-only">{t('configuration.history.new')}: </span>
                {version.cleared ? (
                  version.subject === 'text' ? (
                    textWords.cleared()
                  ) : version.subject === 'school_role_power' ? (
                    schoolPowerWords.cleared(version.defaultScope)
                  ) : (
                    t(
                      version.subject === 'feature'
                        ? 'configuration.summary.feature_cleared'
                        : 'configuration.history.cleared'
                    )
                  )
                ) : scopeLines?.next ? (
                  <ScopeLines lines={scopeLines.next} />
                ) : (
                  valueText(version, version.value)
                )}
              </span>
            </p>
            {version.locked && (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Icon name="lock" size={14} />
                {t('configuration.history.locked')}
              </p>
            )}
            {version.secret && (
              <p className="text-sm text-muted-foreground">
                {t('configuration.history.secret_note')}
              </p>
            )}
          </div>
        )
      },
    },
    {
      id: 'who',
      header: t('configuration.history.who'),
      cell: (version) =>
        version.actorName || version.approverName ? (
          <div className="space-y-0.5 text-sm">
            {version.actorName && <p className="break-words">{version.actorName}</p>}
            {version.approverName && (
              <p className="break-words text-muted-foreground">
                {t('configuration.history.approved_by', { name: version.approverName })}
              </p>
            )}
          </div>
        ) : (
          <span className="text-muted-foreground">–</span>
        ),
    },
    {
      id: 'when',
      header: t('configuration.history.when'),
      cell: (version) => <span className="text-sm">{when(version.createdAt)}</span>,
    },
  ]

  if (can.restore) {
    columns.push({
      id: 'restore',
      header: t('configuration.history.actions'),
      size: 240,
      cell: (version) => (
        <div className="flex flex-col items-start gap-2">
          {version.restorable ? (
            <RestoreButton
              path={`${PATH}/${version.id}/pulihkan`}
              label={t('configuration.history.restore')}
              testId={`restore-${version.id}`}
            />
          ) : (
            <span className="text-sm text-muted-foreground">
              {t('configuration.history.not_restorable')}
            </span>
          )}
          {version.changeRequestId !== null && firstOfRequest.has(version.id) && (
            <RestoreButton
              path={`${PATH}/perubahan/${version.changeRequestId}/pulihkan`}
              label={t('configuration.history.restore_request')}
              testId={`restore-request-${version.changeRequestId}`}
              variant="ghost"
            />
          )}
        </div>
      ),
    })
  }

  return (
    <>
      <PageHeader
        title={
          scopeOfKey && key
            ? staffScopeLabel(key, staffScopeByKey.get(key))
            : t(scopeList ? 'staff.scope_history.title' : 'configuration.history.title')
        }
        eyebrow={scopeOfKey ? t('staff.scope_history.eyebrow') : undefined}
        eyebrowIcon={scopeOfKey ? 'activity' : undefined}
        description={t(
          textKey(
            'configuration.history.intro',
            'configuration.history.power_intro',
            'staff.scope_history.intro',
            'configuration.history.school_power_intro'
          )
        )}
        back={
          scopeList
            ? scopeOfKey
              ? {
                  href: `/staf/${scopeOfKey.staffId}`,
                  label: scopeName ?? t('nav.console.staff'),
                }
              : { href: '/staf', label: t('nav.console.staff') }
            : powerList
              ? { href: '/peran', label: t('nav.console.access') }
              : textList
                ? { href: '/teks-istilah', label: t('nav.console.texts') }
                : templateList
                  ? { href: '/templat', label: t('nav.console.templates') }
                  : mayOpenApprovals
                    ? { href: '/persetujuan', label: t('configuration.approvals.title') }
                    : undefined
        }
      />

      {keys.length > 1 || key ? (
        <Form
          action={PATH}
          method="get"
          className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border bg-card p-4 shadow-xs"
        >
          <FormField
            label={t(
              textKey(
                'configuration.history.filter_key',
                'configuration.history.filter_power',
                'staff.scope_history.filter',
                'configuration.history.filter_school_power'
              )
            )}
            className="min-w-60 flex-1"
          >
            {(field) => (
              <select
                {...field}
                name="key"
                value={selectedKey}
                onChange={(event) => setSelectedKey(event.target.value)}
                className={controlClass}
                data-testid="history-key"
              >
                <option value="">
                  {t(
                    textKey(
                      'configuration.history.all_keys',
                      'configuration.history.all_powers',
                      'staff.scope_history.all',
                      'configuration.history.all_school_powers'
                    )
                  )}
                </option>
                {keys.map((option) => (
                  <option key={option} value={option}>
                    {itemLabel(
                      option,
                      subjectOfKey(option),
                      null,
                      staffScopeByKey.get(option),
                      templateNameByKey.get(option)
                    )}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          {powerList || schoolPowerList || scopeList || textList || templateList ? (
            <input type="hidden" name="subject" value={subject} />
          ) : (
            selectedKey &&
            subjectOfKey(selectedKey) !== 'setting' && (
              <input type="hidden" name="subject" value={subjectOfKey(selectedKey)} />
            )
          )}
          <Button type="submit">{t('configuration.history.filter_apply')}</Button>
        </Form>
      ) : null}

      <DataTable
        rows={versions}
        columns={columns}
        getRowId={(version) => String(version.id)}
        caption={t(
          textKey(
            'configuration.history.caption',
            'configuration.history.power_caption',
            'staff.scope_history.caption',
            'configuration.history.school_power_caption'
          )
        )}
        empty={<EmptyState icon="activity" description={t('configuration.history.empty')} />}
      />

      {(page > 1 || hasMore) && (
        <nav
          aria-label={t('configuration.history.title')}
          className="mt-4 flex flex-wrap justify-between gap-2"
        >
          {page > 1 ? (
            <Button asChild variant="outline">
              <Link href={pageHref(page - 1, key, subject)} data-testid="history-newer">
                <Icon name="chevron-left" size={16} />
                {t('configuration.history.newer')}
              </Link>
            </Button>
          ) : (
            <span />
          )}
          {hasMore && (
            <Button asChild variant="outline">
              <Link href={pageHref(page + 1, key, subject)} data-testid="history-more">
                {t('configuration.history.more')}
                <Icon name="chevron-right" size={16} />
              </Link>
            </Button>
          )}
        </nav>
      )}
    </>
  )
}

function RestoreButton({
  path,
  label,
  testId,
  variant = 'outline',
}: {
  path: string
  label: string
  testId: string
  variant?: 'outline' | 'ghost'
}) {
  return (
    <Form action={path} method="post">
      {({ processing }) => (
        <Button
          type="submit"
          size="sm"
          variant={variant}
          disabled={processing}
          data-testid={testId}
          className="h-auto min-h-11 max-w-full justify-start py-1.5 text-left whitespace-normal md:h-auto md:min-h-8"
        >
          <Icon name="undo" size={16} className="shrink-0" />
          {label}
        </Button>
      )}
    </Form>
  )
}
