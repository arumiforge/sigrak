import { useState } from 'react'
import { Form, Head, Link } from '@inertiajs/react'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { ConsentField } from '~/components/early_access/consent_field'
import { SchoolFields, type RegencyOptions } from '~/components/early_access/school_fields'
import { TurnstileWidget } from '~/components/turnstile_widget'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'
import type { SchoolLevel } from '../../../app/levels/school_levels'

type Kind = 'school' | 'teacher'

type Props = {
  regions: RegencyOptions
  turnstile: { siteKey: string } | null
  privacyUrl: string
  /** Levels a school can choose today (D-618). */
  levelOptions: SchoolLevel[]
}

/**
 * /daftar while early access is on (RS-32, D-498): a school's operator
 * or a teacher applies for a beta place. The form asks only what the
 * decision needs: the school by NPSN for both kinds (D-502), the
 * person and a WhatsApp number; the result page says what happens next.
 */
export default function EarlyAccessApply({ regions, turnstile, privacyUrl, levelOptions }: Props) {
  const t = useT()
  const [kind, setKind] = useState<Kind>('school')

  return (
    <>
      <Head title={t('early_access.apply.title')} />
      <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
        {t('early_access.apply.title')}
      </h1>
      <p className="mt-2 text-muted-foreground">{t('early_access.apply.intro')}</p>
      <p className="mt-2 text-sm">{t('early_access.apply.free_month')}</p>

      <Form action="/daftar" method="post" className="mt-6 space-y-6">
        {({ errors, processing }) => (
          <>
            <fieldset>
              <legend className="text-sm font-semibold">
                {t('early_access.apply.kind_legend')}
              </legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {(['school', 'teacher'] as const).map((value) => (
                  <label
                    key={value}
                    className={cn(
                      'flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3',
                      kind === value ? 'border-primary bg-accent' : 'bg-card hover:bg-accent'
                    )}
                  >
                    <input
                      type="radio"
                      name="applicant_kind"
                      value={value}
                      checked={kind === value}
                      onChange={() => setKind(value)}
                      className="mt-0.5 size-5 shrink-0"
                    />
                    <span>
                      <span className="block font-semibold">
                        {t(`early_access.apply.kind_${value}`)}
                      </span>
                      <span className="block text-sm text-muted-foreground">
                        {t(`early_access.apply.kind_${value}_hint`)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>

            {/* Both kinds name a school by NPSN (D-502); key resets the lookup on a switch. */}
            <section className="space-y-4" key={kind}>
              <h2 className="text-lg font-bold">
                {kind === 'school'
                  ? t('early_access.apply.school_heading')
                  : t('early_access.apply.teacher_heading')}
              </h2>
              <SchoolFields
                regions={regions}
                errors={errors}
                levelOptions={levelOptions}
                mode={kind}
              />
            </section>

            <section className="space-y-4">
              <h2 className="text-lg font-bold">
                {t(`early_access.apply.person_heading_${kind}`)}
              </h2>
              <TextField
                label={t('early_access.apply.name')}
                name="name"
                autoComplete="name"
                required
                maxLength={150}
                error={errors.name}
              />
              <TextField
                label={t('early_access.apply.email')}
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                hint={t('early_access.apply.email_hint')}
                error={errors.email}
              />
              <TextField
                label={t('early_access.apply.whatsapp')}
                name="whatsapp"
                type="tel"
                autoComplete="tel"
                inputMode="tel"
                required
                maxLength={30}
                hint={t('early_access.apply.whatsapp_hint')}
                error={errors.whatsapp}
              />
              <FormField
                label={t('early_access.apply.message')}
                hint={t('early_access.apply.optional')}
                error={errors.message}
              >
                {(field) => (
                  <textarea
                    {...field}
                    name="message"
                    maxLength={500}
                    rows={3}
                    className={cn(controlClass, 'py-2.5')}
                  />
                )}
              </FormField>
            </section>

            <ConsentField privacyUrl={privacyUrl} error={errors.consent} application />
            <TurnstileWidget widget={turnstile} error={errors.turnstile} />

            <Button type="submit" className="w-full" disabled={processing}>
              {processing ? t('early_access.apply.submitting') : t('early_access.apply.submit')}
            </Button>
          </>
        )}
      </Form>

      <p className="mt-6 text-sm text-muted-foreground">
        {t('auth.links.has_account')}{' '}
        <Link href="/masuk" className="font-semibold text-primary underline">
          {t('auth.links.login')}
        </Link>
      </p>
    </>
  )
}
