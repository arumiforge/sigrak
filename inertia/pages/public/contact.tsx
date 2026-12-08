import { Link } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Icon, type IconName } from '~/components/icon'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import { primaryCtaKey, useSite } from '~/components/marketing/site'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { IconBox } from '~/components/patterns/icon_box'
import type { IconBoxTone } from '~/components/patterns/icon_box_tones'
import { TurnstileWidget } from '~/components/turnstile_widget'
import { Button } from '~/components/ui/button'
import { controlClass } from '~/components/ui/input'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { hoverLift, variants } from '~/lib/motion'
import { cn } from '~/lib/utils'
import { LoaderSmall } from '~/components/ui/loader'

type Field = 'name' | 'role' | 'school' | 'contact' | 'topic' | 'message'
type Problem = Field | 'turnstile'
type Values = Record<Field, string>

type Props = {
  turnstile: { siteKey: string } | null
  privacyPath: string
  roles: string[]
  topics: string[]
  limits: {
    nameMax: number
    schoolMax: number
    contactMax: number
    messageMin: number
    messageMax: number
  }
  /** `?topik=` from a role page, e.g. /kontak?topik=school#formulir. */
  topic: string | null
  /** A post without JavaScript comes back with what was typed and its problems. */
  values: Partial<Values> | null
  fieldErrors: Partial<Record<Problem, string>> | null
  formError: string | null
  sent: boolean
}

const fieldId = (field: Field) => `kontak-${field}`

const EMPTY: Values = { name: '', role: '', school: '', contact: '', topic: '', message: '' }

/**
 * sigrak.com/kontak (UX-12c; sitemap.md `/kontak`, D-459): the contact
 * form for schools, pengawas and everyone else, beside the shortcuts a
 * visitor may have come for. Studio source: contact-us-page-04 (form
 * card beside contact cards).
 *
 * Sending: with JavaScript the form posts JSON and shows the result in
 * place (no reload, what was typed stays on a refusal); without it the
 * browser posts the form and the server sends the page back. Feedback
 * (docs/fondasi/feedback.md): field errors under each field with a
 * summary on top that takes focus (tier 3), refusals for the whole form
 * as a banner in the form (tier 2), the sent state as a result panel
 * that takes focus (tier 4). No toast: the public site has none.
 */
export default function Contact(props: Props) {
  const t = useT()
  const site = useSite()

  return (
    <>
      <PublicHead
        title={t('marketing_tools.contact.meta_title')}
        description={t('marketing_tools.contact.meta_description')}
        path="/kontak"
      />
      <PageHero
        eyebrow={<Eyebrow icon="mail">{t('marketing_tools.contact.eyebrow')}</Eyebrow>}
        title={t('marketing_tools.contact.headline')}
        intro={t('marketing_tools.contact.intro')}
      />

      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] lg:items-start">
          <div
            id="formulir"
            className="scroll-mt-24 rounded-3xl border bg-card p-5 shadow-lg sm:p-8"
          >
            <ContactForm {...props} />
          </div>

          <aside aria-labelledby="kontak-lain" className="space-y-4">
            <h2 id="kontak-lain" className="text-lg font-bold">
              {t('marketing_tools.contact.side.title')}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <SideCard
                icon="teachers"
                tone="category-1"
                title={t('marketing_tools.contact.side.teacher_title')}
                body={t('marketing_tools.contact.side.teacher_body')}
                href={site.signUpUrl}
                link={t(primaryCtaKey(site))}
                external
              />
              <SideCard
                icon="school"
                tone="category-2"
                title={t('marketing_tools.contact.side.school_title')}
                body={t('marketing_tools.contact.side.school_body')}
                href="/harga/hitung?untuk=sekolah"
                link={t('marketing_tools.contact.side.school_link')}
              />
              <SideCard
                icon="sparkles"
                tone="category-3"
                title={t('marketing_tools.contact.side.demo_title')}
                body={t('marketing_tools.contact.side.demo_body')}
                href="/demo"
                link={t('marketing_tools.contact.side.demo_link')}
              />
              <SideCard
                icon="key"
                tone="category-5"
                title={t('marketing_tools.contact.side.account_title')}
                body={t('marketing_tools.contact.side.account_body')}
                href={site.loginUrl}
                link={t('marketing_tools.contact.side.account_link')}
                external
              />
              <SideCard
                icon="health"
                tone="category-6"
                title={t('marketing_tools.contact.side.status_title')}
                body={t('marketing_tools.contact.side.status_body')}
                href={site.statusUrl}
                link={t('marketing_tools.contact.side.status_link')}
                external
              />
            </ul>
          </aside>
        </div>
      </section>
    </>
  )
}

function SideCard({
  icon,
  tone,
  title,
  body,
  href,
  link,
  external = false,
}: {
  icon: IconName
  tone: IconBoxTone
  title: string
  body: string
  href: string
  link: string
  external?: boolean
}) {
  const label = (
    <>
      {link}
      <Icon name="arrow-right" size={16} />
    </>
  )
  const linkClass =
    'mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary after:absolute after:inset-0 hover:underline sm:min-h-0'
  return (
    <motion.li
      whileHover={hoverLift}
      className="relative flex gap-4 rounded-2xl border bg-card p-4 shadow-xs focus-within:ring-2 focus-within:ring-ring"
    >
      <IconBox icon={icon} tone={tone} />
      <div className="min-w-0">
        <h3 className="font-bold">{title}</h3>
        <p className="text-sm text-pretty text-muted-foreground">{body}</p>
        {external ? (
          <a href={href} className={linkClass}>
            {label}
          </a>
        ) : (
          <Link href={href} className={linkClass}>
            {label}
          </Link>
        )}
      </div>
    </motion.li>
  )
}

function ContactForm({
  turnstile,
  privacyPath,
  roles,
  topics,
  limits,
  topic,
  values: echoed,
  fieldErrors,
  formError: initialFormError,
  sent: initiallySent,
}: Props) {
  const t = useT()
  const [values, setValues] = useState<Values>(() => ({
    ...EMPTY,
    topic: topic ?? '',
    ...echoed,
  }))
  const [errors, setErrors] = useState<Partial<Record<Problem, string>>>(fieldErrors ?? {})
  const [formError, setFormError] = useState<string | null>(initialFormError)
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>(initiallySent ? 'sent' : 'idle')
  /** Bumped after every refusal, so Turnstile shows a fresh check (a token is spent once). */
  const [attempt, setAttempt] = useState(0)
  const summaryRef = useRef<HTMLDivElement>(null)
  /** Move focus to what replaces the other panel once it has mounted (AnimatePresence "wait"). */
  const focusResult = useRef(initiallySent)
  const focusName = useRef(false)
  const resultRef = (heading: HTMLHeadingElement | null) => {
    if (heading && focusResult.current) {
      focusResult.current = false
      heading.focus()
    }
  }

  const problems = (Object.keys(errors) as Problem[]).filter((key) => errors[key])

  // After a no-script post the summary (or the result) takes focus once.
  useEffect(() => {
    if (!initiallySent && fieldErrors && Object.keys(fieldErrors).length > 0)
      summaryRef.current?.focus()
  }, [initiallySent, fieldErrors])

  const set = (field: Field) => (value: string) => {
    setValues((current) => ({ ...current, [field]: value }))
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }))
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setFormError(null)
    const data = Object.fromEntries(new FormData(event.currentTarget).entries())
    let response: Response
    try {
      response = await fetch('/kontak', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(data),
        credentials: 'omit',
      })
    } catch {
      setState('idle')
      setFormError(t('marketing_tools.contact.form_errors.network'))
      setAttempt((count) => count + 1)
      return
    }
    if (response.status === 201) {
      setErrors({})
      focusResult.current = true
      setState('sent')
      return
    }
    setState('idle')
    setAttempt((count) => count + 1)
    const body = (await response.json().catch(() => null)) as {
      errors?: Partial<Record<Problem, string>>
      error?: string
    } | null
    if (response.status === 422 && body?.errors) {
      setErrors(body.errors)
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setFormError(body?.error ?? t('marketing_tools.contact.form_errors.unknown'))
  }

  function again() {
    setValues({ ...EMPTY, topic: values.topic })
    setErrors({})
    setFormError(null)
    setState('idle')
    setAttempt((count) => count + 1)
    focusName.current = true
  }

  return (
    <AnimatePresence mode="wait" initial={false}>
      {state === 'sent' ? (
        <motion.div
          key="sent"
          variants={variants.scaleIn}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="flex flex-col items-start gap-4 py-4 sm:py-8"
        >
          <IconBox icon="success" tone="success" size="xl" shape="circle" />
          <h2
            ref={resultRef}
            tabIndex={-1}
            className="text-2xl font-extrabold tracking-tight outline-none sm:text-3xl"
          >
            {t('marketing_tools.contact.sent_title')}
          </h2>
          <p className="max-w-xl text-pretty text-muted-foreground">
            {t('marketing_tools.contact.sent_body')}
          </p>
          <p className="max-w-xl text-pretty">{t('marketing_tools.contact.sent_next')}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/harga/hitung">{t('marketing_tools.contact.side.school_link')}</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/demo">{t('marketing_tools.contact.side.demo_link')}</Link>
            </Button>
            <Button type="button" variant="ghost" onClick={again}>
              {t('marketing_tools.contact.send_another')}
            </Button>
          </div>
        </motion.div>
      ) : (
        <motion.form
          key="form"
          onAnimationComplete={() => {
            if (!focusName.current) return
            focusName.current = false
            document.getElementById(fieldId('name'))?.focus()
          }}
          variants={variants.fade}
          initial="hidden"
          animate="visible"
          exit="exit"
          action="/kontak"
          method="post"
          noValidate
          onSubmit={submit}
          aria-labelledby="kontak-form-judul"
          aria-busy={state === 'sending'}
          className="space-y-5"
        >
          <div className="space-y-1">
            <h2 id="kontak-form-judul" className="text-xl font-bold sm:text-2xl">
              {t('marketing_tools.contact.form_title')}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t('marketing_tools.contact.form_intro')}
            </p>
          </div>

          {turnstile && (
            <noscript>
              <p className="rounded-xl border border-warning/35 bg-warning-soft p-3 text-sm">
                {t('marketing_tools.contact.noscript')}
              </p>
            </noscript>
          )}

          {problems.length > 0 && (
            <div
              ref={summaryRef}
              tabIndex={-1}
              role="alert"
              className="rounded-xl border border-destructive/35 bg-destructive-soft p-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <p className="flex items-center gap-2 font-semibold text-destructive">
                <Icon name="error" size={18} />
                {t('marketing_tools.contact.summary_title')}
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-sm">
                {problems.map((problem) => (
                  <li key={problem}>
                    {problem === 'turnstile' ? (
                      errors[problem]
                    ) : (
                      <a href={`#${fieldId(problem)}`} className="font-medium underline">
                        {errors[problem]}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {formError && (
            <p
              role="alert"
              className="flex gap-2 rounded-xl border border-warning/35 bg-warning-soft p-3 text-sm"
            >
              <Icon name="warning" size={18} className="mt-0.5 shrink-0" />
              {formError}
            </p>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput
              field="name"
              label={t('marketing_tools.contact.fields.name')}
              value={values.name}
              onChange={set('name')}
              error={errors.name}
              autoComplete="name"
              maxLength={limits.nameMax}
            />
            <TextInput
              field="contact"
              label={t('marketing_tools.contact.fields.contact')}
              hint={t('marketing_tools.contact.fields.contact_hint')}
              value={values.contact}
              onChange={set('contact')}
              error={errors.contact}
              autoComplete="email"
              maxLength={limits.contactMax}
            />
          </div>

          <fieldset
            aria-describedby={errors.role ? `${fieldId('role')}-error` : undefined}
            className="space-y-2"
          >
            <legend className="text-sm font-semibold">
              {t('marketing_tools.contact.fields.role')}
            </legend>
            <div id={fieldId('role')} tabIndex={-1} className="flex flex-wrap gap-2 outline-none">
              {roles.map((role) => {
                const checked = values.role === role
                return (
                  <label
                    key={role}
                    className={cn(
                      'relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-(--duration-fast)',
                      'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                      checked
                        ? 'border-primary bg-primary text-primary-foreground'
                        : 'bg-background hover:bg-muted'
                    )}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={role}
                      checked={checked}
                      onChange={() => set('role')(role)}
                      aria-invalid={errors.role ? true : undefined}
                      className="sr-only"
                    />
                    {checked && <Icon name="check" size={16} />}
                    {t(`marketing_tools.contact.roles.${role}`)}
                  </label>
                )
              })}
            </div>
            {errors.role && (
              <p id={`${fieldId('role')}-error`} className="text-sm font-medium text-destructive">
                {errors.role}
              </p>
            )}
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <TextInput
              field="school"
              label={t('marketing_tools.contact.fields.school')}
              optional={t('marketing_tools.contact.optional')}
              hint={t('marketing_tools.contact.fields.school_hint')}
              value={values.school}
              onChange={set('school')}
              error={errors.school}
              autoComplete="organization"
              maxLength={limits.schoolMax}
            />
            <FieldShell
              field="topic"
              label={t('marketing_tools.contact.fields.topic')}
              error={errors.topic}
            >
              {(described) => (
                <select
                  id={fieldId('topic')}
                  name="topic"
                  value={values.topic}
                  onChange={(event) => set('topic')(event.target.value)}
                  aria-invalid={errors.topic ? true : undefined}
                  aria-describedby={described}
                  className={controlClass}
                >
                  <option value="">{t('marketing_tools.contact.choose')}</option>
                  {topics.map((key) => (
                    <option key={key} value={key}>
                      {t(`marketing_tools.contact.topics.${key}`)}
                    </option>
                  ))}
                </select>
              )}
            </FieldShell>
          </div>

          <FieldShell
            field="message"
            label={t('marketing_tools.contact.fields.message')}
            hint={
              <>
                {t('marketing_tools.contact.fields.message_hint', { min: limits.messageMin })}{' '}
                <span className="tabular-nums">
                  {t('marketing_tools.contact.fields.message_count', {
                    count: formatNumber(values.message.length),
                    max: formatNumber(limits.messageMax),
                  })}
                </span>
              </>
            }
            error={errors.message}
          >
            {(described) => (
              <textarea
                id={fieldId('message')}
                name="message"
                rows={6}
                value={values.message}
                maxLength={limits.messageMax}
                onChange={(event) => set('message')(event.target.value)}
                aria-invalid={errors.message ? true : undefined}
                aria-describedby={described}
                className={cn(controlClass, 'h-auto min-h-36 py-2.5 leading-relaxed')}
              />
            )}
          </FieldShell>

          {/* Honeypot: hidden from people and from assistive technology. */}
          <div aria-hidden className="sr-only">
            <label htmlFor="kontak-website">{t('marketing_tools.contact.fields.honeypot')}</label>
            <input
              id="kontak-website"
              name="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <TurnstileWidget key={attempt} widget={turnstile} />

          <p className="text-sm text-pretty text-muted-foreground">
            {t('marketing_tools.contact.privacy_before')}{' '}
            <a href={privacyPath} className="font-semibold text-primary underline">
              {t('marketing_tools.contact.privacy_link')}
            </a>
            {t('marketing_tools.contact.privacy_after')}
          </p>

          <Button
            type="submit"
            size="lg"
            className="w-full sm:w-auto"
            disabled={state === 'sending'}
          >
            {state === 'sending' ? (
              <>
                <LoaderSmall />
                {t('marketing_tools.contact.sending')}
              </>
            ) : (
              <>
                <Icon name="mail" />
                {t('marketing_tools.contact.submit')}
              </>
            )}
          </Button>
        </motion.form>
      )}
    </AnimatePresence>
  )
}

/** Label, control, hint and error with a fixed id, so the error summary can link to the control. */
function FieldShell({
  field,
  label,
  optional,
  hint,
  error,
  children,
}: {
  field: Field
  label: string
  optional?: string
  hint?: ReactNode
  error?: string
  children: (describedBy: string | undefined) => ReactNode
}) {
  const id = fieldId(field)
  const described =
    [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') ||
    undefined
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">
        {label}
        {optional && <span className="font-normal text-muted-foreground"> ({optional})</span>}
      </label>
      {children(described)}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-sm font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}

function TextInput({
  field,
  label,
  optional,
  hint,
  value,
  onChange,
  error,
  autoComplete,
  inputMode,
  maxLength,
}: {
  field: Field
  label: string
  optional?: string
  hint?: string
  value: string
  onChange: (value: string) => void
  error?: string
  autoComplete: string
  inputMode?: 'email' | 'text'
  maxLength: number
}) {
  return (
    <FieldShell field={field} label={label} optional={optional} hint={hint} error={error}>
      {(described) => (
        <input
          id={fieldId(field)}
          name={field}
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          autoComplete={autoComplete}
          inputMode={inputMode}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={described}
          className={controlClass}
        />
      )}
    </FieldShell>
  )
}
