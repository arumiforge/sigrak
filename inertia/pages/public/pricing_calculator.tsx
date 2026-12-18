import { Link, usePage } from '@inertiajs/react'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { useEffect, useId, useMemo, useState } from 'react'
import { Icon, type IconName } from '~/components/icon'
import { Tag } from '~/components/marketing/parts'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import { usePrices, useSite, useTrialParams } from '~/components/marketing/site'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { IconBox } from '~/components/patterns/icon_box'
import type { CategoryTone } from '~/components/patterns/icon_box_tones'
import { AnimatedAmount } from '~/components/public_tools/animated_amount'
import {
  MAX_TEACHERS,
  PAYERS,
  SOON_ADD_ONS,
  clampTeachers,
  parseState,
  quote,
  serializeState,
  type AddOn,
  type CalculatorState,
  type Payer,
  type Prices,
} from '~/components/public_tools/price_quote'
import { Button } from '~/components/ui/button'
import { controlClass } from '~/components/ui/input'
import { formatCurrency } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { spring, transition, variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

const PAYER_ICONS: Record<Payer, IconName> = {
  teacher: 'teachers',
  school: 'school',
  supervisor: 'access',
}

/** The same icons and category hues as the add-ons on /harga. */
const ADD_ON_LOOK: Record<AddOn, { icon: IconName; tone: CategoryTone }> = {
  tka: { icon: 'practice', tone: 'category-1' },
  games: { icon: 'game', tone: 'category-2' },
  report: { icon: 'chart', tone: 'category-3' },
  finance: { icon: 'packages', tone: 'category-4' },
  school_book: { icon: 'book', tone: 'category-5' },
  student_book: { icon: 'directory', tone: 'category-6' },
}

const PATH = '/harga/hitung'

/**
 * sigrak.com/harga/hitung (UX-12c, D-503): the price calculator. Only
 * decided prices (D-157, D-158; price_quote.ts); SIGRAK Pengawas has
 * none yet (D-500) and says so exactly like /harga. The choice lives in
 * the address (`?untuk=sekolah&guru=12&tambahan=rapor`), so the server
 * renders the same calculation and a principal can share it. Studio
 * source: pricing-component (plan cards and the summary card).
 */
export default function PricingCalculator() {
  const t = useT()
  const site = useSite()
  const prices = usePrices()
  const { url } = usePage()
  const [state, setState] = useState<CalculatorState>(() =>
    parseState(url.includes('?') ? url.slice(url.indexOf('?')) : '', prices)
  )
  const [copied, setCopied] = useState<'idle' | 'done' | 'failed'>('idle')
  const result = useMemo(() => quote(state, prices), [state, prices])

  // Keep the address in step, without a visit and without losing Inertia's history state.
  useEffect(() => {
    const query = serializeState(state, prices)
    const next = query ? `${PATH}?${query}` : PATH
    if (window.location.pathname + window.location.search !== next) {
      window.history.replaceState(window.history.state, '', next + window.location.hash)
    }
  }, [state, prices])

  const update = (change: Partial<CalculatorState>) => {
    setState((current) => ({ ...current, ...change }))
    setCopied('idle')
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setCopied('done')
    } catch {
      setCopied('failed')
    }
  }

  return (
    <>
      <PublicHead
        title={t('marketing_tools.calculator.meta_title')}
        description={t('marketing_tools.calculator.meta_description')}
        path={PATH}
      />
      <PageHero
        eyebrow={<Eyebrow icon="chart">{t('marketing_tools.calculator.eyebrow')}</Eyebrow>}
        title={t('marketing_tools.calculator.headline')}
        intro={t('marketing_tools.calculator.intro')}
      />

      <section className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:items-start">
          <div className="space-y-8">
            <PayerChoice value={state.payer} onChange={(payer) => update({ payer })} />

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={state.payer}
                variants={variants.fadeUp}
                initial="hidden"
                animate="visible"
                exit="exit"
              >
                {state.payer === 'teacher' && (
                  <TeacherPanel
                    subscribed={state.schoolSubscribed}
                    onChange={(schoolSubscribed) => update({ schoolSubscribed })}
                  />
                )}
                {state.payer === 'school' && (
                  <SchoolPanel
                    prices={prices}
                    teachers={state.teachers}
                    addOns={state.addOns}
                    onTeachers={(teachers) => update({ teachers: clampTeachers(teachers) })}
                    onAddOns={(addOns) => update({ addOns })}
                  />
                )}
                {state.payer === 'supervisor' && <SupervisorPanel />}
              </motion.div>
            </AnimatePresence>
          </div>

          <aside
            aria-labelledby="perkiraan-judul"
            className="glass-strong relative overflow-hidden rounded-3xl border border-glass-border p-5 shadow-lg sm:p-7 lg:sticky lg:top-24"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 top-0 h-1.5 bg-gradient-brand"
            />
            <h2 id="perkiraan-judul" className="text-lg font-bold">
              {t('marketing_tools.calculator.quote.title')}
            </h2>

            {result.priced ? (
              <>
                <LayoutGroup>
                  <ul className="mt-4 divide-y text-sm">
                    <AnimatePresence initial={false}>
                      {result.lines.map((line) => (
                        <motion.li
                          key={line.key}
                          layout
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={transition.move}
                          className="flex items-baseline justify-between gap-4 overflow-hidden py-2.5"
                        >
                          <span className="text-pretty">
                            {line.key.startsWith('add_on.')
                              ? t(`marketing_tools.calculator.add_ons.${line.key.slice(7)}`)
                              : line.key === 'teachers'
                                ? t('marketing_tools.calculator.quote.teachers_line', {
                                    count: line.count ?? 0,
                                  })
                                : t(`marketing_tools.calculator.quote.${line.key}`)}
                          </span>
                          <AnimatedAmount value={line.amount} className="font-semibold" />
                        </motion.li>
                      ))}
                    </AnimatePresence>
                  </ul>
                </LayoutGroup>

                {state.payer === 'school' ? (
                  <dl className="mt-4 space-y-3 border-t pt-4">
                    <Total
                      label={t('marketing_tools.calculator.quote.school_total')}
                      value={result.schoolTotal}
                    />
                    {result.teachersTotal > 0 && (
                      <>
                        <p className="text-sm text-muted-foreground">
                          {t('marketing_tools.calculator.quote.teachers_each', {
                            price: formatCurrency(result.teacherEach),
                          })}
                        </p>
                        <Total
                          label={t('marketing_tools.calculator.quote.everyone_total')}
                          value={result.total}
                          large
                        />
                      </>
                    )}
                  </dl>
                ) : (
                  <dl className="mt-4 border-t pt-4">
                    <Total
                      label={t('marketing_tools.calculator.quote.teacher_total')}
                      value={result.total}
                      large
                    />
                  </dl>
                )}
                <p className="mt-1 text-sm text-muted-foreground">
                  {t('marketing_tools.calculator.quote.per_year')}
                </p>
                <p className="sr-only" aria-live="polite">
                  {`${t('marketing_tools.calculator.quote.title')}: ${formatCurrency(
                    state.payer === 'school' ? result.schoolTotal : result.total
                  )}`}
                </p>
              </>
            ) : (
              <div className="mt-4 space-y-2">
                <p className="text-sm font-semibold text-muted-foreground">
                  {t('marketing_tools.calculator.quote.not_priced')}
                </p>
                <p className="text-2xl font-extrabold tracking-tight text-balance">
                  {t('marketing_tools.calculator.supervisor.price')}
                </p>
              </div>
            )}

            <div className="mt-5 space-y-3 text-sm text-pretty text-muted-foreground">
              <p className="flex gap-2">
                <Icon name="info" size={18} className="mt-0.5 shrink-0" />
                {t('marketing_tools.calculator.quote.note')}
              </p>
              {site.earlyAccess && (
                <p className="flex gap-2">
                  <Icon name="sparkles" size={18} className="mt-0.5 shrink-0 text-primary" />
                  {t('marketing_tools.calculator.quote.early_access')}
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:flex-col xl:flex-row">
              {state.payer === 'teacher' ? (
                <Button asChild className="marketing-shine">
                  <a href={site.signUpUrl}>
                    {t(site.earlyAccess ? 'marketing.cta.apply' : 'marketing.cta.try_free')}
                  </a>
                </Button>
              ) : (
                <Button asChild>
                  <Link
                    href={
                      state.payer === 'school'
                        ? '/kontak?topik=school#formulir'
                        : '/kontak#formulir'
                    }
                  >
                    {t('marketing_tools.calculator.contact_school')}
                  </Link>
                </Button>
              )}
              <Button type="button" variant="outline" onClick={copyLink}>
                <Icon name={copied === 'done' ? 'check' : 'external'} />
                {t('marketing_tools.calculator.copy_link')}
              </Button>
            </div>
            <p aria-live="polite" className="mt-2 min-h-5 text-sm">
              {copied === 'done' && t('marketing_tools.calculator.copied')}
              {copied === 'failed' && t('marketing_tools.calculator.copy_failed')}
            </p>
            <Link
              href="/harga"
              className="mt-2 inline-flex min-h-11 items-center gap-1.5 font-semibold text-primary hover:underline sm:min-h-0"
            >
              {t('marketing_tools.calculator.see_pricing')}
              <Icon name="arrow-right" size={16} />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}

function Total({ label, value, large = false }: { label: string; value: number; large?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className={cn('font-semibold', large && 'text-base')}>{label}</dt>
      <dd>
        <AnimatedAmount
          value={value}
          className={cn(
            'font-extrabold tracking-tight',
            large ? 'text-3xl sm:text-4xl' : 'text-xl'
          )}
        />
      </dd>
    </div>
  )
}

/** Three cards as one radio group; the selected one carries a sliding highlight. */
function PayerChoice({ value, onChange }: { value: Payer; onChange: (payer: Payer) => void }) {
  const t = useT()
  const name = useId()
  return (
    <fieldset className="space-y-3">
      <legend className="text-lg font-bold">{t('marketing_tools.calculator.payer_label')}</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {PAYERS.map((payer) => {
          const checked = value === payer
          return (
            <label
              key={payer}
              className={cn(
                'relative flex cursor-pointer flex-col gap-3 rounded-2xl border bg-card p-4 shadow-xs transition-colors duration-(--duration-fast)',
                'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                checked ? 'border-primary' : 'hover:bg-muted/60'
              )}
            >
              {checked && (
                <motion.span
                  layoutId={`${name}-highlight`}
                  transition={spring.snappy}
                  aria-hidden
                  className="absolute inset-0 rounded-2xl bg-accent/60 ring-2 ring-primary"
                />
              )}
              <input
                type="radio"
                name={name}
                value={payer}
                checked={checked}
                onChange={() => onChange(payer)}
                className="sr-only"
              />
              <span className="relative flex items-center justify-between gap-2">
                <IconBox
                  icon={PAYER_ICONS[payer]}
                  tone={checked ? 'primary' : 'neutral'}
                  active={checked}
                />
                {checked && <Icon name="success" className="text-primary" />}
              </span>
              <span className="relative">
                <span className="block font-bold">
                  {t(`marketing_tools.calculator.payers.${payer}`)}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {t(`marketing_tools.calculator.payer_hints.${payer}`)}
                </span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function TeacherPanel({
  subscribed,
  onChange,
}: {
  subscribed: boolean
  onChange: (subscribed: boolean) => void
}) {
  const t = useT()
  const trials = useTrialParams()
  const name = useId()
  const options = [
    { value: true, label: t('marketing_tools.calculator.teacher.school_yes') },
    { value: false, label: t('marketing_tools.calculator.teacher.school_no') },
  ]
  return (
    <div className="space-y-5 rounded-3xl border bg-card p-5 shadow-xs sm:p-6">
      <fieldset className="space-y-3">
        <legend className="font-bold">
          {t('marketing_tools.calculator.teacher.school_question')}
        </legend>
        <div className="flex flex-wrap gap-2">
          {options.map((option) => {
            const checked = subscribed === option.value
            return (
              <label
                key={String(option.value)}
                className={cn(
                  'inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-(--duration-fast)',
                  'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                  checked
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'bg-background hover:bg-muted'
                )}
              >
                <input
                  type="radio"
                  name={name}
                  checked={checked}
                  onChange={() => onChange(option.value)}
                  className="sr-only"
                />
                {checked && <Icon name="check" size={16} />}
                {option.label}
              </label>
            )
          })}
        </div>
      </fieldset>
      <p className="flex gap-3 rounded-2xl bg-muted p-4 text-sm text-pretty">
        <IconBox icon="game" tone="category-2" size="sm" />
        {t('marketing_tools.calculator.teacher.games_note', trials)}
      </p>
    </div>
  )
}

function SchoolPanel({
  prices,
  teachers,
  addOns,
  onTeachers,
  onAddOns,
}: {
  teachers: number
  prices: Prices
  addOns: AddOn[]
  onTeachers: (teachers: number) => void
  onAddOns: (addOns: AddOn[]) => void
}) {
  const t = useT()
  const inputId = useId()
  /** What is typed while the field has focus; otherwise the field shows the count. */
  const [typed, setTyped] = useState<string | null>(null)

  const toggle = (addOn: AddOn) =>
    onAddOns(
      addOns.includes(addOn)
        ? addOns.filter((item) => item !== addOn)
        : prices.addOns.filter((item) => item === addOn || addOns.includes(item))
    )

  return (
    <div className="space-y-6 rounded-3xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="space-y-2">
        <label htmlFor={inputId} className="block font-bold">
          {t('marketing_tools.calculator.school.teachers_question')}
        </label>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onTeachers(teachers - 1)}
            disabled={teachers <= 0}
            aria-label={t('marketing_tools.calculator.school.decrease')}
          >
            <Icon name="minus" />
          </Button>
          <input
            id={inputId}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={typed ?? String(teachers)}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, '').slice(0, 3)
              setTyped(digits)
              if (digits !== '') onTeachers(Number(digits))
            }}
            onBlur={() => setTyped(null)}
            aria-describedby={`${inputId}-hint`}
            className={cn(controlClass, 'w-24 text-center text-lg font-bold tabular-nums')}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => onTeachers(teachers + 1)}
            disabled={teachers >= MAX_TEACHERS}
            aria-label={t('marketing_tools.calculator.school.increase')}
          >
            <Icon name="add" />
          </Button>
        </div>
        <p id={`${inputId}-hint`} className="text-sm text-pretty text-muted-foreground">
          {t('marketing_tools.calculator.school.teachers_hint', {
            price:
              prices.teacherAtSchool === null
                ? t('marketing.pricing.price_tba')
                : formatCurrency(prices.teacherAtSchool),
          })}
        </p>
      </div>

      <fieldset className="space-y-3">
        <legend className="font-bold">
          {t('marketing_tools.calculator.school.add_ons_label')}
        </legend>
        <p className="text-sm text-muted-foreground">
          {t('marketing_tools.calculator.school.add_ons_hint', {
            price: formatCurrency(prices.addOn),
          })}
        </p>
        <ul className="grid gap-3 sm:grid-cols-2">
          {prices.addOns.map((addOn) => {
            const checked = addOns.includes(addOn)
            return (
              <li key={addOn}>
                <label
                  className={cn(
                    'flex h-full cursor-pointer gap-3 rounded-2xl border p-4 transition-colors duration-(--duration-fast)',
                    'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                    checked ? 'border-primary bg-accent/50' : 'bg-background hover:bg-muted/60'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(addOn)}
                    className="mt-1 size-5 shrink-0 accent-(--primary)"
                  />
                  <IconBox
                    icon={ADD_ON_LOOK[addOn].icon}
                    tone={ADD_ON_LOOK[addOn].tone}
                    size="sm"
                  />
                  <span className="min-w-0 space-y-0.5">
                    <span className="flex flex-wrap items-center gap-2 font-semibold">
                      {t(`marketing_tools.calculator.add_ons.${addOn}`)}
                      {SOON_ADD_ONS.includes(addOn) && (
                        <Tag>{t('marketing_tools.calculator.soon')}</Tag>
                      )}
                    </span>
                    <span className="block text-sm text-pretty text-muted-foreground">
                      {t(`marketing_tools.calculator.add_on_details.${addOn}`)}
                    </span>
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </fieldset>

      <p className="flex gap-2 text-sm text-pretty text-muted-foreground">
        <Icon name="info" size={18} className="mt-0.5 shrink-0" />
        {t('marketing_tools.calculator.school.collective')}
      </p>
    </div>
  )
}

function SupervisorPanel() {
  const t = useT()
  return (
    <div className="space-y-4 rounded-3xl border bg-card p-5 shadow-xs sm:p-6">
      <div className="flex items-center gap-3">
        <IconBox icon="access" tone="primary" />
        <p className="text-xl font-bold text-balance">
          {t('marketing_tools.calculator.supervisor.price')}
        </p>
      </div>
      <p className="text-pretty text-muted-foreground">
        {t('marketing_tools.calculator.supervisor.body')}
      </p>
      <Button asChild variant="outline">
        <Link href="/kontak#formulir">{t('marketing_tools.calculator.supervisor.contact')}</Link>
      </Button>
    </div>
  )
}
