import { useEffect, useMemo, useState } from 'react'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { StatusChip } from '~/components/patterns/status_chip'
import { TextField } from '~/components/text_field'
import { useT } from '~/lib/i18n'
import type { SchoolLevel } from '../../../app/levels/school_levels'

export type RegencyOptions = {
  provinces: { id: number; name: string }[]
  regencies: { id: number; provinceId: number; label: string }[]
}

type Lookup =
  | { state: 'idle' }
  | { state: 'checking' }
  | { state: 'not_found' }
  | {
      state: 'found'
      name: string
      regionName: string
      taken: boolean
      known: boolean
      offered: boolean
    }

type Errors = Partial<Record<string, string>>

/**
 * Province, then kabupaten/kota (posted as `regency`). The province
 * only narrows the second list and is not sent.
 */
export function RegencyPicker({
  regions,
  error,
  optional = false,
}: {
  regions: RegencyOptions
  error?: string
  optional?: boolean
}) {
  const t = useT()
  const [province, setProvince] = useState('')
  const regencies = useMemo(
    () => regions.regencies.filter((regency) => String(regency.provinceId) === province),
    [regions, province]
  )

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <FormField label={t('early_access.apply.province')}>
        {(field) => (
          <select
            {...field}
            value={province}
            onChange={(event) => setProvince(event.target.value)}
            className={controlClass}
            required={!optional}
          >
            <option value="">{t('early_access.apply.province_placeholder')}</option>
            {regions.provinces.map((option) => (
              <option key={option.id} value={option.id}>
                {option.name}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <FormField
        label={t('early_access.apply.regency')}
        hint={province ? undefined : t('early_access.apply.regency_first')}
        error={error}
      >
        {(field) => (
          <select
            {...field}
            name="regency"
            defaultValue=""
            key={province}
            disabled={!province}
            required={!optional}
            className={controlClass}
          >
            <option value="">{t('early_access.apply.regency_placeholder')}</option>
            {regencies.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label}
              </option>
            ))}
          </select>
        )}
      </FormField>
    </div>
  )
}

/**
 * The school part of the application and of an invitation: NPSN first,
 * looked up in the school directory as it is typed. A known school
 * shows its name and needs nothing more; an unknown NPSN asks for the
 * name, the level and the kabupaten/kota. The server checks again.
 *
 * `teacher` (D-502): the school a teacher teaches at. A school that
 * already uses SIGRAK is fine there (the teacher may still apply
 * alone), so the notice is informative, not a refusal.
 */
export function SchoolFields({
  regions,
  errors,
  levelOptions,
  mode = 'school',
}: {
  regions: RegencyOptions
  errors: Errors
  /** Levels a school can choose today (D-618). */
  levelOptions: SchoolLevel[]
  mode?: 'school' | 'teacher'
}) {
  const t = useT()
  const [npsn, setNpsn] = useState('')
  // The answer for the NPSN it was asked for; anything else counts as idle or checking.
  const [answer, setAnswer] = useState<{ npsn: string; lookup: Lookup } | null>(null)
  const complete = /^\d{8}$/.test(npsn)
  const lookup: Lookup = !complete
    ? { state: 'idle' }
    : answer?.npsn === npsn
      ? answer.lookup
      : { state: 'checking' }

  useEffect(() => {
    if (!/^\d{8}$/.test(npsn)) return
    const controller = new AbortController()
    fetch(`/daftar/npsn/${npsn}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : { found: false }))
      .then(
        (data: {
          found: boolean
          name?: string
          regionName?: string
          regionId?: number | null
          taken?: boolean
          offered?: boolean
        }) => {
          setAnswer({
            npsn,
            lookup: data.found
              ? {
                  state: 'found',
                  name: data.name ?? '',
                  regionName: data.regionName ?? '',
                  taken: Boolean(data.taken),
                  known: data.regionId !== null && data.regionId !== undefined,
                  offered: data.offered !== false,
                }
              : { state: 'not_found' },
          })
        }
      )
      .catch(() => {
        if (!controller.signal.aborted) setAnswer({ npsn, lookup: { state: 'not_found' } })
      })
    return () => controller.abort()
  }, [npsn])

  const needsDetails =
    lookup.state === 'not_found' || (lookup.state === 'found' && lookup.offered && !lookup.known)

  return (
    <div className="space-y-4">
      <TextField
        label={t('early_access.apply.npsn')}
        name="npsn"
        inputMode="numeric"
        autoComplete="off"
        maxLength={8}
        pattern="[0-9]{8}"
        required
        value={npsn}
        onChange={(event) => setNpsn(event.target.value.replace(/\D/g, '').slice(0, 8))}
        hint={
          mode === 'teacher'
            ? t('early_access.apply.teacher_npsn_hint')
            : t('early_access.apply.npsn_hint')
        }
        error={errors.npsn}
      />
      <div aria-live="polite" className="min-h-0 empty:hidden">
        {lookup.state === 'checking' && (
          <p className="text-sm text-muted-foreground">{t('early_access.apply.npsn_checking')}</p>
        )}
        {lookup.state === 'found' && !lookup.offered && (
          <StatusChip tone="warning" icon>
            {t('early_access.apply.level_not_offered')}
          </StatusChip>
        )}
        {lookup.state === 'found' && lookup.offered && !lookup.taken && (
          <StatusChip tone="success" icon>
            {t('early_access.apply.npsn_found', { name: lookup.name, region: lookup.regionName })}
          </StatusChip>
        )}
        {lookup.state === 'found' && lookup.offered && lookup.taken && mode === 'school' && (
          <StatusChip tone="warning" icon>
            {t('early_access.apply.npsn_taken')}
          </StatusChip>
        )}
        {lookup.state === 'found' && lookup.offered && lookup.taken && mode === 'teacher' && (
          <div className="space-y-1">
            <StatusChip tone="success" icon>
              {t('early_access.apply.npsn_found', {
                name: lookup.name,
                region: lookup.regionName,
              })}
            </StatusChip>
            <p className="text-sm text-muted-foreground">
              {t('early_access.apply.teacher_npsn_taken')}
            </p>
          </div>
        )}
        {lookup.state === 'not_found' && (
          <p className="text-sm text-muted-foreground">{t('early_access.apply.npsn_not_found')}</p>
        )}
      </div>

      {(needsDetails || errors.school_name || errors.level || errors.regency) && (
        <>
          <TextField
            label={t('early_access.apply.school_name')}
            name="school_name"
            autoComplete="organization"
            maxLength={150}
            required
            error={errors.school_name}
          />
          <FormField label={t('early_access.apply.level')} error={errors.level}>
            {(field) => (
              <select {...field} name="level" defaultValue="" required className={controlClass}>
                <option value="">{t('early_access.apply.level_placeholder')}</option>
                {levelOptions.map((level) => (
                  <option key={level} value={level}>
                    {t(`early_access.apply.levels.${level}`)}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <RegencyPicker regions={regions} error={errors.regency} />
        </>
      )}
    </div>
  )
}
