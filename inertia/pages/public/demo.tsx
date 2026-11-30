import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Icon, type IconName } from '~/components/icon'
import { Tag } from '~/components/marketing/parts'
import { PageHero } from '~/components/marketing/page_hero'
import { PublicHead } from '~/components/marketing/public_head'
import { primaryCtaKey, useSite } from '~/components/marketing/site'
import { Eyebrow } from '~/components/patterns/eyebrow'
import { IconBox } from '~/components/patterns/icon_box'
import type { CategoryTone } from '~/components/patterns/icon_box_tones'
import {
  BUILD_PARTS,
  BUILD_PART_MS,
  DEMO_GOALS,
  DEMO_GROUPS,
  DEMO_GROUP_MAX,
  DEMO_GROUP_START,
  DEMO_MODELS,
  DEMO_STEPS,
  DEMO_TEMPLATES,
  DEMO_TOPICS,
  FIX_MS,
  resolvedModel,
  type DemoGoal,
  type DemoGroup,
  type DemoModel,
  type DemoTopic,
  type EditableRow,
} from '~/components/public_tools/demo_data'
import { Button } from '~/components/ui/button'
import { controlClass } from '~/components/ui/input'
import { Progress } from '~/components/ui/progress'
import { ShimmerSkeleton } from '~/components/ui/shimmer_skeleton'
import { Stepper } from '~/components/ui/stepper'
import { useT } from '~/lib/i18n'
import { duration, ease, spring, variants } from '~/lib/motion'
import { useReducedMotionPreference } from '~/lib/motion_preference'
import { cn } from '~/lib/utils'

type Answers = {
  when: 'next' | 'free'
  topic: DemoTopic
  goals: DemoGoal[]
  model: DemoModel
  groups: Record<DemoGroup, number>
}

const START: Answers = {
  when: 'next',
  topic: 'plants',
  goals: ['goal_one', 'goal_two'],
  model: 'auto',
  groups: DEMO_GROUP_START,
}

const TEMPLATE_LOOK: Record<
  (typeof DEMO_TEMPLATES)[number],
  { icon: IconName; tone: CategoryTone }
> = {
  rpm: { icon: 'document', tone: 'category-1' },
  question_bank: { icon: 'list', tone: 'category-2' },
  worksheet: { icon: 'write', tone: 'category-3' },
  quiz: { icon: 'game', tone: 'category-4' },
}

/**
 * sigrak.com/demo (UX-12c, D-503): a guided walk through a teacher's RPM
 * flow on built-in sample data (components/public_tools/demo_data.ts,
 * copy `marketing_tools.demo.*`). Everything happens in the browser: no
 * account, no request, no AI call, nothing stored. The server renders
 * the first step as the page's poster; the rest needs JavaScript.
 * Studio sources: multi-step-form (stepper and step panels),
 * shimmer-skeleton (the "Perbaiki bagian ini" wait).
 */
export default function Demo() {
  const t = useT()
  const [step, setStep] = useState(0)
  const [direction, setDirection] = useState(1)
  const [answers, setAnswers] = useState<Answers>(START)
  const moved = useRef(false)
  /* Each step's heading mounts after the last step has left (AnimatePresence "wait"): focus it then. */
  const focusHeading = (heading: HTMLHeadingElement | null) => {
    if (heading && moved.current) heading.focus()
  }

  function go(index: number) {
    moved.current = true
    setDirection(index > step ? 1 : -1)
    setStep(index)
  }

  function restart() {
    setAnswers(START)
    go(0)
  }

  const steps = DEMO_STEPS.map((id) => ({ id, title: t(`marketing_tools.demo.steps.${id}`) }))
  const current = DEMO_STEPS[step]

  return (
    <>
      <PublicHead
        title={t('marketing_tools.demo.meta_title')}
        description={t('marketing_tools.demo.meta_description')}
        path="/demo"
      />
      <PageHero
        eyebrow={<Eyebrow icon="sparkles">{t('marketing_tools.demo.eyebrow')}</Eyebrow>}
        title={t('marketing_tools.demo.headline')}
        intro={t('marketing_tools.demo.intro')}
      />

      <section aria-labelledby="demo-langkah" className="px-4 pb-16 sm:px-6 sm:pb-24 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-6">
          <div className="rounded-3xl border bg-card p-4 shadow-xs sm:p-5">
            <Stepper
              steps={steps}
              current={step}
              label={t('marketing_tools.demo.steps_label')}
              onStepClick={(index) => index < step && go(index)}
              className="hidden sm:grid"
            />
            {/* Phones: one line and a bar instead of four rows. */}
            <div className="space-y-2 sm:hidden">
              <p className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold text-muted-foreground">
                  {t('marketing_tools.demo.step_of', { current: step + 1, total: steps.length })}
                </span>
                <span className="font-bold">{steps[step].title}</span>
              </p>
              <Progress value={((step + 1) / steps.length) * 100} size="sm" aria-hidden />
            </div>
          </div>

          <div className="relative overflow-hidden rounded-3xl border bg-card shadow-lg">
            <span className="absolute top-4 right-4 z-10">
              <Tag tone="info">{t('marketing_tools.demo.sample')}</Tag>
            </span>
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.div
                key={current}
                custom={direction}
                initial={{ opacity: 0, x: direction * 24 }}
                animate={{
                  opacity: 1,
                  x: 0,
                  transition: { duration: duration.slow, ease: ease.enter },
                }}
                exit={{
                  opacity: 0,
                  x: direction * -16,
                  transition: { duration: duration.fast, ease: ease.exit },
                }}
                className="p-5 sm:p-8"
              >
                <h2
                  id="demo-langkah"
                  ref={focusHeading}
                  tabIndex={-1}
                  className="pr-20 text-2xl font-extrabold tracking-tight outline-none sm:text-3xl"
                >
                  {t(`marketing_tools.demo.${current}.title`)}
                </h2>
                {current === 'template' && <TemplateStep onNext={() => go(1)} />}
                {current === 'answer' && (
                  <AnswerStep
                    answers={answers}
                    onChange={setAnswers}
                    onBack={() => go(0)}
                    onNext={() => go(2)}
                  />
                )}
                {current === 'build' && <BuildStep onDone={() => go(3)} />}
                {current === 'review' && <ReviewStep answers={answers} onRestart={restart} />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  )
}

function StepIntro({ children }: { children: ReactNode }) {
  return <p className="mt-2 max-w-2xl text-pretty text-muted-foreground">{children}</p>
}

function TemplateStep({ onNext }: { onNext: () => void }) {
  const t = useT()
  return (
    <>
      <StepIntro>{t('marketing_tools.demo.template.intro')}</StepIntro>
      <motion.ul
        variants={variants.list}
        initial="hidden"
        animate="visible"
        className="mt-6 grid gap-3 sm:grid-cols-2"
      >
        {DEMO_TEMPLATES.map((template, index) => {
          const available = template === 'rpm'
          return (
            <motion.li key={template} custom={index} variants={variants.listItem}>
              <div
                className={cn(
                  'relative flex h-full gap-4 rounded-2xl border p-4',
                  available
                    ? 'border-primary bg-accent/40 ring-2 ring-primary'
                    : 'border-dashed bg-background'
                )}
              >
                <IconBox icon={TEMPLATE_LOOK[template].icon} tone={TEMPLATE_LOOK[template].tone} />
                <div className="min-w-0 space-y-1">
                  <p className="flex flex-wrap items-center gap-2 font-bold">
                    {t(`marketing_tools.demo.template.names.${template}`)}
                    {available ? (
                      <Tag tone="info">{t('marketing_tools.demo.template.chosen')}</Tag>
                    ) : (
                      <Tag>{t('marketing_tools.demo.template.not_in_demo')}</Tag>
                    )}
                  </p>
                  <p className="text-sm text-pretty text-muted-foreground">
                    {t(`marketing_tools.demo.template.bodies.${template}`)}
                  </p>
                </div>
              </div>
            </motion.li>
          )
        })}
      </motion.ul>
      <StepButtons onNext={onNext} nextLabel={t('marketing_tools.demo.next')} />
    </>
  )
}

function StepButtons({
  onBack,
  onNext,
  nextLabel,
}: {
  onBack?: () => void
  onNext: () => void
  nextLabel: string
}) {
  const t = useT()
  return (
    <div className="mt-8 flex flex-wrap justify-between gap-3 border-t pt-5">
      {onBack ? (
        <Button type="button" variant="ghost" onClick={onBack}>
          <Icon name="chevron-left" />
          {t('marketing_tools.demo.back')}
        </Button>
      ) : (
        <span />
      )}
      <Button type="button" onClick={onNext} className="marketing-shine">
        {nextLabel}
        <Icon name="arrow-right" />
      </Button>
    </div>
  )
}

/** A radio group drawn as chips; the chosen one is filled and ticked (never colour alone). */
function ChipChoice<Value extends string>({
  legend,
  hint,
  options,
  value,
  onChange,
  label,
}: {
  legend: string
  hint?: string
  options: readonly Value[]
  value: Value
  onChange: (value: Value) => void
  label: (value: Value) => string
}) {
  const name = useId()
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-semibold">{legend}</legend>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const checked = value === option
          return (
            <label
              key={option}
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
                value={option}
                checked={checked}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              {checked && <Icon name="check" size={16} />}
              {label(option)}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

function AnswerStep({
  answers,
  onChange,
  onBack,
  onNext,
}: {
  answers: Answers
  onChange: (answers: Answers) => void
  onBack: () => void
  onNext: () => void
}) {
  const t = useT()
  const [goalsError, setGoalsError] = useState(false)
  const goalsRef = useRef<HTMLFieldSetElement>(null)
  const set = (change: Partial<Answers>) => onChange({ ...answers, ...change })

  function next() {
    if (answers.goals.length === 0) {
      setGoalsError(true)
      goalsRef.current?.focus()
      return
    }
    onNext()
  }

  const filled = ['class', 'subject', 'phase', 'meeting'] as const

  return (
    <>
      <StepIntro>{t('marketing_tools.demo.answer.intro')}</StepIntro>

      <div className="mt-6 rounded-2xl border border-dashed bg-muted/50 p-4">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Icon name="lock" size={16} />
          {t('marketing_tools.demo.answer.filled_title')}
        </p>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {filled.map((key) => (
            <div key={key} className="rounded-xl bg-background p-3">
              <dt className="text-xs text-muted-foreground">
                {t(`marketing_tools.demo.answer.filled.${key}_label`)}
              </dt>
              <dd className="font-semibold">{t(`marketing_tools.demo.answer.filled.${key}`)}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 text-xs text-muted-foreground">
          {t('marketing_tools.demo.answer.filled_note')}
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <QuestionGroup index={1} title={t('marketing_tools.demo.answer.when_title')}>
          <WhenChoice value={answers.when} onChange={(when) => set({ when })} />
        </QuestionGroup>

        <QuestionGroup index={2} title={t('marketing_tools.demo.answer.what_title')}>
          <ChipChoice
            legend={t('marketing_tools.demo.answer.material_label')}
            options={DEMO_TOPICS}
            value={answers.topic}
            onChange={(topic) => set({ topic })}
            label={(topic) => t(`marketing_tools.demo.topics.${topic}.name`)}
          />
          <fieldset
            ref={goalsRef}
            tabIndex={-1}
            aria-describedby={goalsError ? 'demo-tujuan-galat' : 'demo-tujuan-petunjuk'}
            className="space-y-2 outline-none"
          >
            <legend className="text-sm font-semibold">
              {t('marketing_tools.demo.answer.goals_label')}
            </legend>
            <p id="demo-tujuan-petunjuk" className="text-xs text-muted-foreground">
              {t('marketing_tools.demo.answer.goals_hint')}
            </p>
            {DEMO_GOALS.map((goal) => {
              const checked = answers.goals.includes(goal)
              return (
                <label
                  key={goal}
                  className={cn(
                    'flex cursor-pointer gap-3 rounded-xl border p-3 text-sm transition-colors duration-(--duration-fast)',
                    'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
                    checked ? 'border-primary bg-accent/40' : 'bg-background hover:bg-muted/60'
                  )}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => {
                      setGoalsError(false)
                      set({
                        goals: checked
                          ? answers.goals.filter((item) => item !== goal)
                          : DEMO_GOALS.filter(
                              (item) => item === goal || answers.goals.includes(item)
                            ),
                      })
                    }}
                    className="mt-0.5 size-5 shrink-0 accent-(--primary)"
                  />
                  <span className="text-pretty">
                    {t(`marketing_tools.demo.topics.${answers.topic}.${goal}`)}
                  </span>
                </label>
              )
            })}
            {goalsError && (
              <p
                id="demo-tujuan-galat"
                role="alert"
                className="text-sm font-medium text-destructive"
              >
                {t('marketing_tools.demo.answer.goals_required')}
              </p>
            )}
          </fieldset>
        </QuestionGroup>

        <QuestionGroup index={3} title={t('marketing_tools.demo.answer.how_title')}>
          <label className="block space-y-1.5">
            <span className="block text-sm font-semibold">
              {t('marketing_tools.demo.answer.model_label')}
            </span>
            <select
              value={answers.model}
              onChange={(event) => set({ model: event.target.value as DemoModel })}
              className={controlClass}
            >
              {DEMO_MODELS.map((model) => (
                <option key={model} value={model}>
                  {t(`marketing_tools.demo.answer.models.${model}`)}
                </option>
              ))}
            </select>
          </label>
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">
              {t('marketing_tools.demo.answer.groups_label')}
            </legend>
            <p className="text-xs text-muted-foreground">
              {t('marketing_tools.demo.answer.groups_hint')}
            </p>
            {DEMO_GROUPS.map((group) => (
              <GroupCounter
                key={group}
                group={group}
                value={answers.groups[group]}
                onChange={(value) => set({ groups: { ...answers.groups, [group]: value } })}
              />
            ))}
          </fieldset>
        </QuestionGroup>
      </div>

      <StepButtons
        onBack={onBack}
        onNext={next}
        nextLabel={t('marketing_tools.demo.answer.submit')}
      />
    </>
  )
}

function QuestionGroup({
  index,
  title,
  children,
}: {
  index: number
  title: string
  children: ReactNode
}) {
  return (
    <section className="space-y-4">
      <h3 className="flex items-center gap-3 text-lg font-bold">
        <span
          aria-hidden
          className="inline-flex size-8 items-center justify-center rounded-full bg-gradient-brand text-sm font-bold text-primary-foreground tabular-nums"
        >
          {index}
        </span>
        {title}
      </h3>
      {children}
    </section>
  )
}

function WhenChoice({
  value,
  onChange,
}: {
  value: Answers['when']
  onChange: (value: Answers['when']) => void
}) {
  const t = useT()
  const name = useId()
  return (
    <fieldset className="space-y-2">
      <legend className="sr-only">{t('marketing_tools.demo.answer.when_title')}</legend>
      {(['next', 'free'] as const).map((option) => {
        const checked = value === option
        return (
          <label
            key={option}
            className={cn(
              'flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors duration-(--duration-fast)',
              'has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring',
              checked ? 'border-primary bg-accent/40' : 'bg-background hover:bg-muted/60'
            )}
          >
            <input
              type="radio"
              name={name}
              checked={checked}
              onChange={() => onChange(option)}
              className="mt-1 size-4 shrink-0 accent-(--primary)"
            />
            <span>
              <span className="block text-sm font-semibold">
                {t(`marketing_tools.demo.answer.when.${option}`)}
              </span>
              <span className="block text-xs text-muted-foreground">
                {t(`marketing_tools.demo.answer.when.${option}_hint`)}
              </span>
            </span>
          </label>
        )
      })}
    </fieldset>
  )
}

function GroupCounter({
  group,
  value,
  onChange,
}: {
  group: DemoGroup
  value: number
  onChange: (value: number) => void
}) {
  const t = useT()
  const name = t(`marketing_tools.demo.answer.groups.${group}`)
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border bg-background p-2 pl-3">
      <span className="text-sm">{name}</span>
      <span className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onChange(Math.max(0, value - 1))}
          disabled={value <= 0}
          aria-label={t('marketing_tools.demo.answer.group_less', { group: name })}
        >
          <Icon name="minus" />
        </Button>
        <output aria-live="polite" className="w-8 text-center font-bold tabular-nums">
          {value}
        </output>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          onClick={() => onChange(Math.min(DEMO_GROUP_MAX, value + 1))}
          disabled={value >= DEMO_GROUP_MAX}
          aria-label={t('marketing_tools.demo.answer.group_more', { group: name })}
        >
          <Icon name="add" />
        </Button>
      </span>
    </div>
  )
}

function BuildStep({ onDone }: { onDone: () => void }) {
  const t = useT()
  const reduced = useReducedMotionPreference()
  const [done, setDone] = useState(reduced ? BUILD_PARTS.length : 0)
  const seeRef = useRef<HTMLButtonElement>(null)
  const finished = done >= BUILD_PARTS.length

  useEffect(() => {
    if (finished) return
    const timer = window.setTimeout(() => setDone((count) => count + 1), BUILD_PART_MS)
    return () => window.clearTimeout(timer)
  }, [done, finished])

  useEffect(() => {
    if (finished && !reduced) seeRef.current?.focus({ preventScroll: true })
  }, [finished, reduced])

  return (
    <>
      <StepIntro>{t('marketing_tools.demo.build.intro')}</StepIntro>
      <p className="mt-4 flex max-w-2xl gap-2 rounded-xl bg-accent/50 p-3 text-sm text-pretty">
        <Icon name="info" size={18} className="mt-0.5 shrink-0" />
        {t('marketing_tools.demo.build.demo_note')}
      </p>

      <div className="mt-6 max-w-2xl space-y-4">
        <p className="text-sm font-semibold text-muted-foreground" aria-live="polite">
          {finished
            ? t('marketing_tools.demo.build.finished')
            : t('marketing_tools.demo.step_of', { current: done + 1, total: BUILD_PARTS.length })}
        </p>
        <Progress value={(done / BUILD_PARTS.length) * 100} aria-hidden />
        <ol className="space-y-2">
          {BUILD_PARTS.map((part, index) => {
            const state = index < done ? 'done' : index === done ? 'working' : 'waiting'
            return (
              <li
                key={part}
                className={cn(
                  'flex items-center gap-3 rounded-xl border p-3 transition-colors duration-(--duration-base)',
                  state === 'done' && 'border-success/35 bg-success-soft',
                  state === 'working' && 'border-primary bg-accent/40'
                )}
              >
                <span className="inline-flex size-8 shrink-0 items-center justify-center">
                  {state === 'done' ? (
                    <motion.span
                      initial={{ scale: 0.6 }}
                      animate={{ scale: 1 }}
                      transition={spring.bouncy}
                    >
                      <Icon name="success" className="text-success" />
                    </motion.span>
                  ) : state === 'working' ? (
                    <Icon name="loading" className="text-primary motion-safe:animate-spin" />
                  ) : (
                    <span className="size-2 rounded-full bg-muted-foreground/40" />
                  )}
                </span>
                <span className="flex-1 font-medium">
                  {t(`marketing_tools.demo.build.parts.${part}`)}
                </span>
                <span className="text-sm text-muted-foreground">
                  {t(`marketing_tools.demo.build.${state}`)}
                </span>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="mt-8 flex justify-end border-t pt-5">
        <Button
          ref={seeRef}
          type="button"
          onClick={onDone}
          disabled={!finished}
          className="marketing-shine"
        >
          {t('marketing_tools.demo.build.see')}
          <Icon name="arrow-right" />
        </Button>
      </div>
    </>
  )
}

type FixState = 'original' | 'fixing' | 'fixed'

function ReviewStep({ answers, onRestart }: { answers: Answers; onRestart: () => void }) {
  const t = useT()
  const site = useSite()
  const reduced = useReducedMotionPreference()
  const [fix, setFix] = useState<FixState>('original')
  const [edits, setEdits] = useState<Partial<Record<EditableRow, string>>>({})
  const [editing, setEditing] = useState<EditableRow | null>(null)
  const [downloadNote, setDownloadNote] = useState(false)
  const topic = (key: string) => t(`marketing_tools.demo.topics.${answers.topic}.${key}`)

  useEffect(() => {
    if (fix !== 'fixing') return
    const timer = window.setTimeout(() => setFix('fixed'), reduced ? 0 : FIX_MS)
    return () => window.clearTimeout(timer)
  }, [fix, reduced])

  const model = t(
    `marketing_tools.demo.answer.models.${resolvedModel(answers.model, answers.topic)}`
  )
  const total = DEMO_GROUPS.reduce((sum, group) => sum + answers.groups[group], 0)
  const learners =
    total > 0
      ? t('marketing_tools.demo.review.learners_groups', answers.groups)
      : t('marketing_tools.demo.review.learners_default')

  const base: Record<EditableRow, string> = {
    understand: topic('understand'),
    apply: fix === 'fixed' ? topic('apply_fixed') : topic('apply'),
    reflect: topic('reflect'),
    initial: topic('initial'),
    process: topic('process'),
    final: topic('final'),
  }
  const text = (row: EditableRow) => edits[row] ?? base[row]

  const row = (key: EditableRow, extra?: ReactNode) => (
    <EditableText
      key={key}
      label={t(`marketing_tools.demo.review.labels.${key}`)}
      value={text(key)}
      edited={edits[key] !== undefined}
      editing={editing === key}
      onEdit={() => setEditing(key)}
      onCancel={() => setEditing(null)}
      onSave={(value) => {
        setEdits((current) => ({ ...current, [key]: value }))
        setEditing(null)
      }}
      busy={key === 'apply' && fix === 'fixing'}
      extra={extra}
    />
  )

  return (
    <>
      <StepIntro>{t('marketing_tools.demo.review.intro')}</StepIntro>

      <article
        aria-labelledby="demo-rpm-judul"
        className="mt-6 rounded-2xl border bg-background shadow-xs"
      >
        <header className="border-b p-5 sm:p-6">
          <p className="text-xs font-semibold tracking-[0.06em] text-primary uppercase">
            {t('marketing_tools.demo.template.names.rpm')}
          </p>
          <h3 id="demo-rpm-judul" className="mt-1 text-xl font-bold text-balance sm:text-2xl">
            {t('marketing_tools.demo.review.doc_title', { material: topic('name') })}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            {t(
              answers.when === 'free'
                ? 'marketing_tools.demo.review.doc_meta_free'
                : 'marketing_tools.demo.review.doc_meta'
            )}
          </p>
        </header>

        <DocSection title={t('marketing_tools.demo.review.sections.identification')}>
          <DocRow label={t('marketing_tools.demo.review.labels.learners')}>{learners}</DocRow>
          <DocRow label={t('marketing_tools.demo.review.labels.material')}>
            {topic('material')}
          </DocRow>
          <DocRow label={t('marketing_tools.demo.review.labels.dimensions')}>
            {topic('dimensions')}
          </DocRow>
        </DocSection>

        <DocSection title={t('marketing_tools.demo.review.sections.design')}>
          <DocRow label={t('marketing_tools.demo.review.labels.cp')}>
            {t('marketing_tools.demo.review.cp_value')}
          </DocRow>
          <DocRow label={t('marketing_tools.demo.review.labels.goals')}>
            <ol className="list-decimal space-y-1 pl-5">
              {answers.goals.map((goal) => (
                <li key={goal}>{topic(goal)}</li>
              ))}
            </ol>
          </DocRow>
          <DocRow label={t('marketing_tools.demo.review.labels.practice')}>
            {t(
              answers.model === 'auto'
                ? 'marketing_tools.demo.review.practice_auto'
                : 'marketing_tools.demo.review.practice_chosen',
              { model }
            )}
          </DocRow>
        </DocSection>

        <DocSection
          title={t('marketing_tools.demo.review.sections.experience')}
          highlight={fix === 'fixed'}
        >
          {row('understand')}
          {row(
            'apply',
            <FixControls
              state={fix}
              onFix={() => setFix('fixing')}
              onUndo={() => setFix('original')}
              disabled={edits.apply !== undefined || editing === 'apply'}
            />
          )}
          {row('reflect')}
        </DocSection>

        <DocSection title={t('marketing_tools.demo.review.sections.assessment')}>
          {row('initial')}
          {row('process')}
          {row('final')}
        </DocSection>

        <footer className="flex flex-wrap items-center gap-3 border-t p-5 sm:p-6">
          <Button type="button" variant="outline" onClick={() => setDownloadNote(true)}>
            <Icon name="printer" />
            {t('marketing_tools.demo.review.download')}
          </Button>
          <p
            aria-live="polite"
            className="min-h-5 flex-1 text-sm text-pretty text-muted-foreground"
          >
            {downloadNote && t('marketing_tools.demo.review.download_note')}
          </p>
        </footer>
      </article>

      <div className="mt-8 flex flex-col gap-4 rounded-2xl bg-gradient-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="space-y-1">
          <p className="text-lg font-bold">{t('marketing_tools.demo.review.finish_title')}</p>
          <p className="max-w-xl text-sm text-pretty text-muted-foreground">
            {t('marketing_tools.demo.review.finish_body')}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild className="marketing-shine shadow-glow">
            <a href={site.signUpUrl}>{t(primaryCtaKey(site))}</a>
          </Button>
          <Button type="button" variant="outline" onClick={onRestart}>
            <Icon name="undo" />
            {t('marketing_tools.demo.restart')}
          </Button>
        </div>
      </div>
    </>
  )
}

function DocSection({
  title,
  highlight = false,
  children,
}: {
  title: string
  highlight?: boolean
  children: ReactNode
}) {
  return (
    <section className="border-b p-5 last:border-b-0 sm:p-6">
      <h4 className="flex items-center gap-2 font-bold">
        {title}
        {highlight && <Icon name="sparkles" size={16} className="text-primary" />}
      </h4>
      <dl className="mt-3 space-y-4">{children}</dl>
    </section>
  )
}

function DocRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-4">
      <dt className="text-sm font-semibold text-muted-foreground">{label}</dt>
      <dd className="text-pretty">{children}</dd>
    </div>
  )
}

function EditableText({
  label,
  value,
  edited,
  editing,
  busy,
  onEdit,
  onCancel,
  onSave,
  extra,
}: {
  label: string
  value: string
  edited: boolean
  editing: boolean
  busy: boolean
  onEdit: () => void
  onCancel: () => void
  onSave: (value: string) => void
  extra?: ReactNode
}) {
  const t = useT()
  const [draft, setDraft] = useState(value)
  const areaRef = useRef<HTMLTextAreaElement>(null)
  const editRef = useRef<HTMLButtonElement>(null)
  const wasEditing = useRef(false)
  /** A text other than the first one (a fix or a save) flashes once when it appears. */
  const [firstValue] = useState(value)

  useEffect(() => {
    if (editing) {
      areaRef.current?.focus()
    } else if (wasEditing.current) {
      editRef.current?.focus()
    }
    wasEditing.current = editing
  }, [editing])

  return (
    <DocRow label={label}>
      {editing ? (
        <div className="space-y-2">
          <textarea
            ref={areaRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape') onCancel()
            }}
            rows={3}
            aria-label={t('marketing_tools.demo.review.edit_label', { part: label })}
            className={cn(controlClass, 'h-auto min-h-24 py-2 leading-relaxed')}
          />
          <div className="flex gap-2">
            <Button type="button" size="sm" onClick={() => onSave(draft.trim() || value)}>
              {t('marketing_tools.demo.review.save')}
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={onCancel}>
              {t('marketing_tools.demo.review.cancel')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          {busy ? (
            <div className="space-y-2" aria-hidden>
              <ShimmerSkeleton className="h-4 w-full" />
              <ShimmerSkeleton className="h-4 w-4/5" />
            </div>
          ) : (
            <p className="relative -mx-1 rounded-md px-1">
              <motion.span
                key={value}
                aria-hidden
                initial={{ opacity: value === firstValue ? 0 : 1 }}
                animate={{ opacity: 0, transition: { duration: 1.2, ease: 'linear' } }}
                className="pointer-events-none absolute inset-0 rounded-md bg-accent"
              />
              <span className="relative">{value}</span>
            </p>
          )}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              ref={editRef}
              type="button"
              size="xs"
              variant="ghost"
              onClick={() => {
                setDraft(value)
                onEdit()
              }}
              disabled={busy}
              aria-label={t('marketing_tools.demo.review.edit_label', { part: label })}
            >
              <Icon name="write" size={16} />
              {t('marketing_tools.demo.review.edit')}
            </Button>
            {extra}
            {edited && <Tag>{t('marketing_tools.demo.review.edited')}</Tag>}
          </div>
        </div>
      )}
    </DocRow>
  )
}

function FixControls({
  state,
  onFix,
  onUndo,
  disabled,
}: {
  state: FixState
  onFix: () => void
  onUndo: () => void
  disabled: boolean
}) {
  const t = useT()
  if (state === 'fixing') {
    return (
      <span role="status" className="inline-flex items-center gap-2 text-sm text-muted-foreground">
        <Icon name="loading" size={16} className="motion-safe:animate-spin" />
        {t('marketing_tools.demo.review.fixing')}
      </span>
    )
  }
  if (state === 'fixed') {
    return (
      <span role="status" className="inline-flex flex-wrap items-center gap-2 text-sm">
        <Icon name="success" size={16} className="text-success" />
        {t('marketing_tools.demo.review.fixed')}
        <Button type="button" size="xs" variant="ghost" onClick={onUndo}>
          <Icon name="undo" size={16} />
          {t('marketing_tools.demo.review.undo')}
        </Button>
      </span>
    )
  }
  return (
    <Button type="button" size="xs" variant="outline" onClick={onFix} disabled={disabled}>
      <Icon name="sparkles" size={16} />
      {t('marketing_tools.demo.review.fix')}
    </Button>
  )
}
