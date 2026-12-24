import { Form, router } from '@inertiajs/react'
import {
  ChangeRow,
  ChangeWarning,
  type FeatureTarget,
  type ItemSubject,
  type SettingValue,
} from '~/components/configuration/change_list'
import { SCHOOL_SETTINGS_PATH } from '~/components/configuration/print_draft'
import { SCHOOL_ROLES_PATH } from '~/components/configuration/school_settings_tabs'
import {
  useFormatSettingValue,
  type SettingTypeView,
} from '~/components/configuration/value_editor'
import { FormField } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { Section } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { Textarea } from '~/components/ui/textarea'
import { useT } from '~/lib/i18n'

type Route = 'owner_confirm' | 'pending_owner' | 'pending_principal' | 'apply'

/** `Source` of app/configuration/resolve.ts. */
type Source =
  | { kind: 'env'; name: string }
  | { kind: 'default' }
  | { kind: 'value'; level: string; scopeId: number | null }

type Item = {
  key: string
  label: string
  /** A setting, a switch (`features.<name>.label`), a term (`text`, D-584) or a Peran sekolah cell (D-690). */
  subject: ItemSubject
  /** A switch item's target; null for a setting. */
  featureTarget: FeatureTarget | null
  /** A school template item's name as a lang key (letterhead or signers, D-586). */
  templateName?: string | null
  /** The code default of a Peran sekolah cell, for "Bawaan (…)". */
  defaultScope?: string | null
  /** Absent for a text item. */
  type?: SettingTypeView
  current: SettingValue
  next: SettingValue
  /** Absent for a text item, whose old side already reads the term in force. */
  source?: Source | null
  clears: boolean
  envWins: boolean
  unchanged: boolean
}

type Props = {
  items: Item[]
  route: Route
  /** Bounds of the start time, `YYYY-MM-DDTHH:mm` in WIB (now to 12 months ahead). */
  schedule: { min: string; max: string }
}

/** `configuration.source.<env|default|level>`. */
function sourceKey(source: Source) {
  return source.kind === 'value' ? source.level : source.kind
}

/** One change, its values named by the setting's own type and choices. */
function SummaryRow({ item }: { item: Item }) {
  const t = useT()
  const format = useFormatSettingValue(item.key)
  const textItem = item.subject === 'text'
  const templateItem = item.subject === 'template'
  return (
    <ChangeRow
      settingKey={item.key}
      subject={item.subject}
      target={SCHOOL_TARGET}
      featureTarget={item.featureTarget}
      templateName={item.templateName}
      defaultScope={item.defaultScope}
      current={item.current}
      next={item.next}
      clears={item.clears}
      locked={false}
      // A text item formats itself: an empty side reads "Teks bawaan", a reset "Kembali ke teks bawaan".
      // A template item shows its own diff (letterhead images, signer rows).
      formatValue={textItem || templateItem ? undefined : (value) => format(value, item.type)}
      notes={
        <>
          {/* A matrix cell already reads "Bawaan (…)" or the school's own scope. */}
          {item.source && item.subject !== 'school_role_power' && (
            <p>
              {t('configuration.summary.source')}:{' '}
              {t(`configuration.source.${sourceKey(item.source)}`)}
            </p>
          )}
          {item.envWins && (
            <ChangeWarning>{t('configuration.summary.env_wins_note')}</ChangeWarning>
          )}
        </>
      }
    />
  )
}

/** The school is the only target of a school draft; the row shows its scope. */
const SCHOOL_TARGET = { level: 'school', schoolId: 0 } as const

/**
 * Sekolah /pengaturan-sekolah/ringkasan (RS-73 part e,
 * configuration-model §8, §10): each change of the draft as old → next
 * with the source it replaces, what happens next (applies now or waits
 * for the principal), an optional reason and an optional start time in
 * WIB. "Batal" drops the draft; nothing was saved before.
 */
export default function SchoolSettingChangeSummary({ items, route, schedule }: Props) {
  const t = useT()
  const toPrincipal = route === 'pending_principal'
  // A draft of Peran sekolah goes back there (D-690).
  const matrix = items.length > 0 && items.every((item) => item.subject === 'school_role_power')

  return (
    <>
      <PageHeader
        title={t('configuration.summary.title')}
        description={t('configuration.summary.intro')}
        back={{
          href: matrix ? SCHOOL_ROLES_PATH : SCHOOL_SETTINGS_PATH,
          label: t('common.actions.back'),
        }}
      />

      <div className="max-w-2xl space-y-4">
        <Section
          title={t(
            matrix
              ? 'configuration.summary.school_role_power_items'
              : 'configuration.summary.setting'
          )}
        >
          <ul className="divide-y">
            {items.map((item, index) => (
              <SummaryRow key={`${item.key}-${index}`} item={item} />
            ))}
          </ul>
        </Section>

        <Alert variant="info" role="status">
          <AlertDescription>
            <p>{t(`configuration.summary.route.${route}_note`)}</p>
          </AlertDescription>
        </Alert>

        <Section title={t('configuration.summary.confirm_title')}>
          <Form action="/pengaturan-sekolah/ringkasan" method="post" className="space-y-4">
            {({ errors, processing }) => (
              <>
                <FormField label={t('configuration.summary.reason')} error={errors.reason}>
                  {(field) => <Textarea {...field} name="reason" maxLength={500} rows={3} />}
                </FormField>
                <TextField
                  label={t('configuration.summary_schedule.label')}
                  hint={t(
                    `configuration.summary_schedule.${toPrincipal ? 'help' : 'help_at_once'}`
                  )}
                  name="starts_at"
                  type="datetime-local"
                  min={schedule.min}
                  max={schedule.max}
                  className="max-w-64"
                  error={errors.starts_at}
                  data-testid="starts-at"
                />
                <div className="flex flex-wrap gap-2">
                  <Button type="submit" disabled={processing} data-testid="confirm-change">
                    {toPrincipal
                      ? t('configuration.school_settings.summary_send')
                      : t('configuration.school_settings.summary_apply')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.post('/pengaturan-sekolah/ringkasan/batal')}
                    disabled={processing}
                    data-testid="cancel-change"
                  >
                    {t('configuration.school_settings.summary_back')}
                  </Button>
                </div>
              </>
            )}
          </Form>
        </Section>
      </div>
    </>
  )
}
