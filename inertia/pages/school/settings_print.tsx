import { useEffect, useId, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { Link, router } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { useFormatWhen } from '~/components/configuration/change_list'
import {
  LETTERHEAD_PATH,
  SCHOOL_PRINT_PREVIEW_PATH,
  SCHOOL_SETTINGS_PATH,
  SIGNERS_MAX,
  SIGNERS_PATH,
  SIGNER_TEXT_MAX,
  imageTypeOf,
  initialSignersOf,
  letterheadProblemsOf,
  normaliseSigners,
  ratioOf,
  ratioText,
  sameSigners,
  signerProblemsOf,
  signersProposalOf,
  sizeText,
  splitErrors,
  storedSizeOf,
  withSignerAdded,
  withSignerChanged,
  withSignerRemoved,
  type ImageFacts,
  type LetterheadProblem,
  type LetterheadRules,
  type LetterheadView,
  type PrintSettingsView,
  type Signer,
  type SignerProblem,
} from '~/components/configuration/print_draft'
import { SignerLine } from '~/components/configuration/print_parts'
import { SamplePagePreview, useSamplePage } from '~/components/configuration/sample_page_preview'
import { SchoolSettingsTabs } from '~/components/configuration/school_settings_tabs'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

type Props = {
  letterhead: LetterheadView | null
  signers: { signers: Signer[]; version: number | null }
  /** A request holds the letterhead or the signers (waiting for the principal or scheduled). */
  pending: { letterhead: boolean; signers: boolean }
  /** The school's term for the head: the default title of the principal's row. */
  headTitle: string
  rules: LetterheadRules
  /** Read-only here; changed in the Pengaturan tab. */
  print: PrintSettingsView
  can: { propose: boolean; approve: boolean }
}

/**
 * Sekolah /pengaturan-sekolah/kop-dan-tanda-tangan (RS-76 part b,
 * D-586, admin-panel.md §16): the school's letterhead image and the
 * signers every SIGRAK document prints. The rules of the image show
 * before upload and the browser checks type, size, width and ratio
 * first; the signers are the principal and up to two more, NIP
 * optional. "Pratinjau" compiles a sample page with the drafts on the
 * server; "Lanjut ke ringkasan" opens the Ringkasan perubahan. The
 * operator's change waits for the principal; the principal's applies
 * after the summary. Complete on a phone (D-562).
 */
export default function SchoolSettingsPrint({
  letterhead,
  signers,
  pending,
  headTitle,
  rules,
  print,
  can,
}: Props) {
  const t = useT()
  const { page, run } = useSamplePage()
  const [letterheadDraft, setLetterheadDraft] = useState<ChosenFile | null>(null)
  const [signersDraft, setSignersDraft] = useState<Signer[]>(() =>
    initialSignersOf(signers.signers, headTitle)
  )
  const [previewProblems, setPreviewProblems] = useState<{
    letterhead: string[]
    byPath: Record<string, string>
    general: string[]
  }>({ letterhead: [], byPath: {}, general: [] })
  const operator = can.propose && !can.approve

  const signersChanged =
    !pending.signers && !sameSigners(signersDraft, initialSignersOf(signers.signers, headTitle))
  const signersValid = signerProblemsOf(signersDraft).length === 0

  const preview = async () => {
    const form = new FormData()
    if (letterheadDraft && letterheadDraft.problems.length === 0) {
      form.append('letterhead', letterheadDraft.file)
    }
    if (signersChanged && signersValid) {
      form.append('signers', JSON.stringify(normaliseSigners(signersDraft)))
    }
    setPreviewProblems({ letterhead: [], byPath: {}, general: [] })
    const answer = await run(SCHOOL_PRINT_PREVIEW_PATH, form)
    if (answer && answer.problems.length > 0) {
      const letterheadMessages = answer.problems
        .filter((problem) => problem.path === 'letterhead')
        .map((problem) => problem.message)
      const rest = Object.fromEntries(
        answer.problems
          .filter((problem) => problem.path !== 'letterhead')
          .map((problem) => [problem.path, problem.message])
      )
      const { byPath, general } = splitErrors(rest)
      setPreviewProblems({ letterhead: letterheadMessages, byPath, general })
    }
  }

  return (
    <>
      <PageHeader
        title={t('templates.school_print.title')}
        description={t('templates.school_print.intro')}
      />

      <SchoolSettingsTabs active="print" />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,24rem)] lg:items-start">
        <div className="min-w-0 space-y-6">
          {operator && (
            <Alert variant="info" data-testid="operator-note">
              <AlertDescription>{t('templates.school_print.needs_principal')}</AlertDescription>
            </Alert>
          )}

          <LetterheadSection
            letterhead={letterhead}
            pending={pending.letterhead}
            rules={rules}
            can={can}
            draft={letterheadDraft}
            onDraft={setLetterheadDraft}
            previewProblems={previewProblems.letterhead}
          />

          <SignersSection
            current={signers}
            pending={pending.signers}
            headTitle={headTitle}
            can={can}
            draft={signersDraft}
            onDraft={setSignersDraft}
            changed={signersChanged}
            previewErrors={previewProblems.byPath}
          />
        </div>

        <aside
          aria-labelledby="sample-title"
          className="space-y-4 rounded-xl border bg-card p-4 shadow-xs sm:p-5 lg:sticky lg:top-20"
          data-testid="print-preview"
        >
          <div className="space-y-1">
            <h2 id="sample-title" className="text-lg font-bold">
              {t('templates.school_print.preview.title')}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t('templates.school_print.preview.intro')}
            </p>
          </div>
          <SamplePagePreview
            page={page}
            onRetry={() => void preview()}
            idleHint={t('templates.school_print.preview.idle')}
          />
          {previewProblems.general.length > 0 && (
            <ul className="space-y-0.5 text-sm text-destructive" role="alert">
              {previewProblems.general.map((message, index) => (
                <li key={`${index}-${message}`} className="flex items-start gap-1.5">
                  <Icon name="warning" size={14} className="mt-0.5 shrink-0" />
                  <span>{message}</span>
                </li>
              ))}
            </ul>
          )}
          <Button
            type="button"
            variant="outline"
            className="w-full"
            loading={page.state === 'loading'}
            onClick={() => void preview()}
            data-testid="run-preview"
          >
            <Icon name="eye" size={18} />
            {page.image
              ? t('templates.school_print.preview.refresh')
              : t('templates.school_print.preview.run')}
          </Button>
          <p className="text-xs text-muted-foreground">
            {t('templates.school_print.preview.drafts_note')}
          </p>
          <PrintSettingsLine print={print} />
        </aside>
      </div>
    </>
  )
}

/** "Kertas A4 · Huruf Arial", with the way to change them. */
function PrintSettingsLine({ print }: { print: PrintSettingsView }) {
  const t = useT()
  return (
    <div className="space-y-1 border-t pt-3 text-sm" data-testid="print-settings">
      <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="flex items-center gap-1.5">
          <Icon name="document" size={16} className="text-muted-foreground" />
          {t('templates.school_print.print.paper', {
            value: t(`settings.print.paper.options.${print.paper}`),
          })}
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="write" size={16} className="text-muted-foreground" />
          {t('templates.school_print.print.font', {
            value: t(`settings.print.font.options.${print.font}`),
          })}
        </span>
      </p>
      <Link
        href={SCHOOL_SETTINGS_PATH}
        className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline md:min-h-0"
      >
        {t('templates.school_print.print.change')}
        <Icon name="chevron-right" size={16} />
      </Link>
    </div>
  )
}

function PendingChip() {
  const t = useT()
  return (
    <StatusChip tone="info" icon="calendar">
      {t('templates.school_print.pending')}
    </StatusChip>
  )
}

/** Why a section cannot be changed now: a request holds it. */
function PendingNote({ approve }: { approve: boolean }) {
  const t = useT()
  return (
    <p
      className="flex items-start gap-1.5 text-sm text-muted-foreground"
      data-testid="pending-note"
    >
      <Icon name="calendar" size={16} className="mt-0.5 shrink-0" />
      <span>
        {approve
          ? t('templates.school_print.pending_note_principal')
          : t('templates.school_print.pending_note')}{' '}
        <Link
          href={approve ? '/persetujuan' : SCHOOL_SETTINGS_PATH}
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {approve
            ? t('templates.school_print.pending_link_principal')
            : t('templates.school_print.pending_link')}
        </Link>
      </span>
    </p>
  )
}

/* ----------------------------------------------------------------------
 * Kop surat
 * -------------------------------------------------------------------- */

type ChosenFile = {
  file: File
  url: string
  facts: ImageFacts
  problems: LetterheadProblem[]
}

/** The file's type by its first bytes and its size in pixels, read in the browser. */
async function factsOf(file: File, rules: LetterheadRules): Promise<ImageFacts> {
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  const type = imageTypeOf(head)
  let width: number | null = null
  let height: number | null = null
  // A file far past the limit is refused by size alone; no need to decode it.
  if (type && file.size <= rules.maxBytes * 4) {
    try {
      // The size comes from the file's header, so an EXIF-rotated photo is
      // measured as stored, the way the server measures it (D-586). The
      // decode only proves the image can be read.
      const size = storedSizeOf(new Uint8Array(await file.arrayBuffer()))
      const bitmap = await createImageBitmap(file, { imageOrientation: 'none' })
      bitmap.close()
      if (size) {
        width = size.width
        height = size.height
      }
    } catch {
      // Unreadable: reported as such below.
    }
  }
  return { type, bytes: file.size, width, height }
}

function useLetterheadWords(rules: LetterheadRules) {
  const t = useT()
  return (problem: LetterheadProblem) => {
    switch (problem.rule) {
      case 'type':
        return t('templates.school_print.letterhead.problems.type')
      case 'too_big':
        return t('templates.school_print.letterhead.problems.too_big', {
          max: sizeText(rules.maxBytes),
        })
      case 'unreadable':
        return t('templates.school_print.letterhead.problems.unreadable')
      case 'too_narrow':
        return t('templates.school_print.letterhead.problems.too_narrow', {
          width: formatNumber(problem.width),
          min: formatNumber(rules.minWidth),
        })
      case 'too_wide':
        return t('templates.school_print.letterhead.problems.too_wide', {
          width: formatNumber(problem.width),
          max: formatNumber(rules.maxWidth),
        })
      case 'ratio':
        return t('templates.school_print.letterhead.problems.ratio', {
          ratio: formatNumber(Math.round(problem.ratio * 10) / 10),
          min: formatNumber(rules.minRatio),
          max: formatNumber(rules.maxRatio),
        })
    }
  }
}

function LetterheadSection({
  letterhead,
  pending,
  rules,
  can,
  draft,
  onDraft,
  previewProblems,
}: {
  letterhead: LetterheadView | null
  pending: boolean
  rules: LetterheadRules
  can: Props['can']
  draft: ChosenFile | null
  onDraft: (draft: ChosenFile | null) => void
  previewProblems: string[]
}) {
  const t = useT()
  const when = useFormatWhen()
  const words = useLetterheadWords(rules)
  const [reading, setReading] = useState(false)
  const [sending, setSending] = useState<'save' | 'reset' | null>(null)
  const [progress, setProgress] = useState<number | null>(null)
  const [serverError, setServerError] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const editable = can.propose && !pending

  // The chosen file's object URL lives as long as it is shown.
  useEffect(
    () => () => {
      if (draft) URL.revokeObjectURL(draft.url)
    },
    [draft]
  )

  const choose = async (file: File | null | undefined) => {
    setServerError(null)
    if (!file) {
      onDraft(null)
      return
    }
    setReading(true)
    const facts = await factsOf(file, rules)
    setReading(false)
    onDraft({
      file,
      url: URL.createObjectURL(file),
      facts,
      problems: letterheadProblemsOf(facts, rules),
    })
  }

  const clear = () => {
    onDraft(null)
    setServerError(null)
    if (inputRef.current) inputRef.current.value = ''
  }

  const send = (reset: boolean) => {
    setServerError(null)
    router.post(LETTERHEAD_PATH, reset ? { reset: 1 } : { letterhead: draft?.file ?? null }, {
      forceFormData: true,
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(reset ? 'reset' : 'save'),
      onProgress: (event) => setProgress(event?.percentage ?? null),
      onFinish: () => {
        setSending(null)
        setProgress(null)
      },
      onError: (errors) => {
        const messages = Object.values(errors as Record<string, string>)
        setServerError(
          (errors as Record<string, string>).letterhead ??
            messages[0] ??
            t('configuration.refused.invalid_value')
        )
      },
    })
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragging(false)
    if (!editable) return
    void choose(event.dataTransfer.files?.[0])
  }

  const problems = [
    ...(draft?.problems.map(words) ?? []),
    ...previewProblems,
    ...(serverError ? [serverError] : []),
  ]
  const ready = draft !== null && draft.problems.length === 0

  return (
    <Section
      title={t('templates.school_print.letterhead.title')}
      description={t('templates.school_print.letterhead.intro')}
      actions={pending ? <PendingChip /> : undefined}
    >
      <div className="space-y-5" data-testid="letterhead-section">
        {pending && <PendingNote approve={can.approve} />}

        <div className="space-y-2">
          <h3 className="text-sm font-semibold">
            {t('templates.school_print.letterhead.current')}
          </h3>
          {letterhead ? (
            <figure className="space-y-1.5" data-testid="letterhead-current">
              <div className="overflow-hidden rounded-lg border bg-card p-2 shadow-xs">
                <img
                  src={letterhead.imageUrl}
                  alt={t('templates.school_print.letterhead.current_alt')}
                  width={letterhead.width}
                  height={letterhead.height}
                  className="h-auto max-h-32 w-full object-contain"
                />
              </div>
              <figcaption className="text-xs text-muted-foreground">
                {t('templates.school_print.letterhead.size', {
                  width: formatNumber(letterhead.width),
                  height: formatNumber(letterhead.height),
                })}
                {letterhead.version !== null &&
                  ` · ${t('templates.school_print.version', { version: formatNumber(letterhead.version) })}`}
                {letterhead.updatedAt &&
                  ` · ${t('templates.school_print.updated_at', { when: when(letterhead.updatedAt) })}`}
              </figcaption>
            </figure>
          ) : (
            <EmptyState
              compact
              icon="document"
              description={t('templates.school_print.letterhead.none')}
            />
          )}
        </div>

        {editable && (
          <div className="space-y-4 border-t pt-4">
            <div className="space-y-1.5" data-testid="letterhead-rules">
              <h3 className="text-sm font-semibold">
                {t('templates.school_print.letterhead.rules_title')}
              </h3>
              <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                <li>{t('templates.school_print.letterhead.rules.type')}</li>
                <li>
                  {t('templates.school_print.letterhead.rules.width', {
                    min: formatNumber(rules.minWidth),
                    max: formatNumber(rules.maxWidth),
                  })}
                </li>
                <li>
                  {t('templates.school_print.letterhead.rules.ratio', {
                    min: formatNumber(rules.minRatio),
                    max: formatNumber(rules.maxRatio),
                    example: `${formatNumber(rules.minWidth * 1.2)} × ${formatNumber(
                      Math.round((rules.minWidth * 1.2) / ((rules.minRatio + rules.maxRatio) / 2))
                    )}`,
                  })}
                </li>
                <li>
                  {t('templates.school_print.letterhead.rules.size', {
                    max: sizeText(rules.maxBytes),
                  })}
                </li>
              </ul>
            </div>

            <div
              onDragOver={(event) => {
                event.preventDefault()
                setDragging(true)
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={onDrop}
              className={cn(
                'rounded-xl border-2 border-dashed p-4 transition-colors duration-(--duration-fast)',
                dragging ? 'border-primary bg-accent' : 'border-border bg-muted/40'
              )}
            >
              <FormField
                label={t('templates.school_print.letterhead.file_label')}
                hint={t('templates.school_print.letterhead.file_hint')}
              >
                {(field) => (
                  // The browser's own file button speaks the browser's language, so a
                  // button in SIGRAK's words opens the hidden input instead.
                  <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
                    <input
                      {...field}
                      ref={inputRef}
                      type="file"
                      name="letterhead"
                      accept={rules.types.join(',')}
                      tabIndex={-1}
                      aria-invalid={problems.length > 0 ? true : undefined}
                      onChange={(event) => void choose(event.currentTarget.files?.[0])}
                      className="sr-only"
                      data-testid="letterhead-file"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => inputRef.current?.click()}
                      aria-describedby={field['aria-describedby']}
                      data-testid="letterhead-pick"
                    >
                      <Icon name="upload" size={16} />
                      {t('templates.school_print.letterhead.pick')}
                    </Button>
                    <span className="min-w-0 truncate text-sm text-muted-foreground">
                      {draft?.file.name ?? t('templates.school_print.letterhead.none_picked')}
                    </span>
                  </div>
                )}
              </FormField>
              {reading && (
                <p
                  className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground"
                  role="status"
                >
                  <Icon name="loading" size={14} className="motion-safe:animate-spin" />
                  {t('templates.school_print.letterhead.reading')}
                </p>
              )}
            </div>

            <AnimatePresence initial={false}>
              {draft && (
                <motion.figure
                  key={draft.url}
                  className="space-y-1.5"
                  variants={variants.fadeUp}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  data-testid="letterhead-draft"
                >
                  <figcaption className="text-sm font-semibold">
                    {t('templates.school_print.letterhead.chosen')}
                  </figcaption>
                  {draft.facts.type && (
                    <div className="overflow-hidden rounded-lg border bg-card p-2 shadow-xs">
                      <img
                        src={draft.url}
                        alt={t('templates.school_print.letterhead.chosen_alt')}
                        className="h-auto max-h-32 w-full object-contain"
                      />
                    </div>
                  )}
                  <p className="text-xs text-muted-foreground">
                    <FactsLine facts={draft.facts} />
                  </p>
                </motion.figure>
              )}
            </AnimatePresence>

            {problems.length > 0 && (
              <ul
                className="space-y-0.5 text-sm text-destructive"
                role="alert"
                data-testid="letterhead-problems"
              >
                {problems.map((message, index) => (
                  <li key={`${index}-${message}`} className="flex items-start gap-1.5">
                    <Icon name="warning" size={14} className="mt-0.5 shrink-0" />
                    <span>{message}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                disabled={!ready || sending !== null}
                loading={sending === 'save'}
                onClick={() => send(false)}
                data-testid="letterhead-save"
              >
                <Icon name="upload" size={18} />
                {sending === 'save' && progress !== null
                  ? t('templates.school_print.uploading', { percent: formatNumber(progress) })
                  : t('templates.school_print.review')}
              </Button>
              {draft && (
                <Button
                  type="button"
                  variant="ghost"
                  disabled={sending !== null}
                  onClick={clear}
                  data-testid="letterhead-clear"
                >
                  {t('templates.school_print.letterhead.clear')}
                </Button>
              )}
              {letterhead && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={sending !== null}
                  loading={sending === 'reset'}
                  onClick={() => send(true)}
                  data-testid="letterhead-reset"
                >
                  <Icon name="undo" size={18} />
                  {t('templates.school_print.reset')}
                </Button>
              )}
            </div>
            {letterhead && (
              <p className="text-xs text-muted-foreground">
                {t('templates.school_print.letterhead.reset_hint')}
              </p>
            )}
          </div>
        )}
      </div>
    </Section>
  )
}

/** "2.480 × 400 piksel · 6,2:1 · 840 KB · PNG". */
function FactsLine({ facts }: { facts: ImageFacts }) {
  const t = useT()
  const ratio = ratioOf(facts.width, facts.height)
  const parts = [
    facts.width !== null && facts.height !== null
      ? t('templates.school_print.letterhead.size', {
          width: formatNumber(facts.width),
          height: formatNumber(facts.height),
        })
      : null,
    ratio !== null ? ratioText(ratio) : null,
    sizeText(facts.bytes),
    facts.type === 'image/png' ? 'PNG' : facts.type === 'image/jpeg' ? 'JPG' : null,
  ].filter(Boolean)
  return <>{parts.join(' · ')}</>
}

/* ----------------------------------------------------------------------
 * Penanda tangan
 * -------------------------------------------------------------------- */

function useSignerWords() {
  const t = useT()
  return (problem: SignerProblem) => {
    switch (problem.rule) {
      case 'empty':
        return t('templates.school_print.signers.problems.empty')
      case 'multiline':
        return t('templates.school_print.signers.problems.multiline')
      case 'too_long':
        return t('templates.school_print.signers.problems.too_long', {
          max: formatNumber(SIGNER_TEXT_MAX),
        })
      case 'too_short':
        return t('templates.school_print.signers.problems.too_short')
      case 'nip':
        return t('templates.school_print.signers.problems.nip')
    }
  }
}

function SignersSection({
  current,
  pending,
  headTitle,
  can,
  draft,
  onDraft,
  changed,
  previewErrors,
}: {
  current: Props['signers']
  pending: boolean
  headTitle: string
  can: Props['can']
  draft: Signer[]
  onDraft: (draft: Signer[]) => void
  changed: boolean
  previewErrors: Record<string, string>
}) {
  const t = useT()
  const words = useSignerWords()
  const [touched, setTouched] = useState<Set<string>>(() => new Set())
  const [tried, setTried] = useState(false)
  const [sending, setSending] = useState<'save' | 'reset' | null>(null)
  const [serverErrors, setServerErrors] = useState<{
    byPath: Record<string, string>
    general: string[]
  }>({ byPath: {}, general: [] })
  const editable = can.propose && !pending
  const local = signerProblemsOf(draft)

  const errorAt = (path: string): string | undefined => {
    const shown = tried || touched.has(path)
    const own = shown ? local.find((problem) => problem.path === path) : undefined
    return (own && words(own)) ?? serverErrors.byPath[path] ?? previewErrors[path]
  }

  const change = (next: Signer[]) => {
    onDraft(next)
    setServerErrors({ byPath: {}, general: [] })
  }

  const send = (reset: boolean) => {
    if (!reset) {
      setTried(true)
      if (local.length > 0 || !changed) return
    }
    router.post(SIGNERS_PATH, signersProposalOf(reset ? null : draft), {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(reset ? 'reset' : 'save'),
      onFinish: () => setSending(null),
      onError: (errors) => setServerErrors(splitErrors(errors as Record<string, string>)),
    })
  }

  return (
    <Section
      title={t('templates.school_print.signers.title')}
      description={t('templates.school_print.signers.intro')}
      actions={pending ? <PendingChip /> : undefined}
    >
      <div className="space-y-5" data-testid="signers-section">
        {pending && <PendingNote approve={can.approve} />}

        {!editable ? (
          current.signers.length > 0 ? (
            <ol className="space-y-2" data-testid="signers-current">
              {current.signers.map((signer, index) => (
                <li
                  key={`${index}-${signer.name}`}
                  className="flex items-start gap-3 rounded-lg border bg-muted/40 px-3 py-2 text-sm"
                >
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-bold text-primary">
                    {formatNumber(index + 1)}
                  </span>
                  <SignerLine signer={signer} />
                </li>
              ))}
            </ol>
          ) : (
            <EmptyState
              compact
              icon="user"
              description={t('templates.school_print.signers.none')}
            />
          )
        ) : (
          <>
            <motion.ol layout className="space-y-4">
              <AnimatePresence initial={false}>
                {draft.map((signer, index) => (
                  <motion.li
                    key={index}
                    layout="position"
                    variants={variants.fadeUp}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                  >
                    <SignerFields
                      index={index}
                      signer={signer}
                      headTitle={headTitle}
                      errorAt={errorAt}
                      onBlur={(path) => setTouched((set) => new Set(set).add(path))}
                      onChange={(part, value) =>
                        change(withSignerChanged(draft, index, part, value))
                      }
                      onRemove={
                        index === 0 ? undefined : () => change(withSignerRemoved(draft, index))
                      }
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </motion.ol>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={draft.length >= SIGNERS_MAX}
                onClick={() => change(withSignerAdded(draft))}
                data-testid="add-signer"
              >
                <Icon name="add" size={16} />
                {t('templates.school_print.signers.add')}
              </Button>
              <p className="text-xs text-muted-foreground">
                {t('templates.school_print.signers.max', { max: formatNumber(SIGNERS_MAX) })}
              </p>
            </div>

            {serverErrors.general.length > 0 && (
              <ul className="space-y-0.5 text-sm text-destructive" role="alert">
                {serverErrors.general.map((message, index) => (
                  <li key={`${index}-${message}`} className="flex items-start gap-1.5">
                    <Icon name="warning" size={14} className="mt-0.5 shrink-0" />
                    <span>{message}</span>
                  </li>
                ))}
              </ul>
            )}
            {tried && local.length > 0 && (
              <p className="text-sm font-medium text-destructive" role="alert">
                {t('templates.school_print.signers.problems_count', {
                  count: formatNumber(local.length),
                })}
              </p>
            )}
            {!changed && (
              <p className="text-xs text-muted-foreground" data-testid="signers-unchanged">
                {t('templates.school_print.signers.unchanged')}
              </p>
            )}

            <div className="flex flex-wrap gap-2 border-t pt-4">
              <Button
                type="button"
                disabled={!changed || sending !== null}
                loading={sending === 'save'}
                onClick={() => send(false)}
                data-testid="signers-save"
              >
                {t('templates.school_print.review')}
              </Button>
              {current.version !== null && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={sending !== null}
                  loading={sending === 'reset'}
                  onClick={() => send(true)}
                  data-testid="signers-reset"
                >
                  <Icon name="undo" size={18} />
                  {t('templates.school_print.reset')}
                </Button>
              )}
            </div>
            {current.version !== null && (
              <p className="text-xs text-muted-foreground">
                {t('templates.school_print.signers.reset_hint')}
              </p>
            )}
          </>
        )}
      </div>
    </Section>
  )
}

/** One signer: title, full name and NIP; the first is the principal and stays. */
function SignerFields({
  index,
  signer,
  headTitle,
  errorAt,
  onBlur,
  onChange,
  onRemove,
}: {
  index: number
  signer: Signer
  headTitle: string
  errorAt: (path: string) => string | undefined
  onBlur: (path: string) => void
  onChange: (part: 'title' | 'name' | 'nip', value: string) => void
  onRemove?: () => void
}) {
  const t = useT()
  const legendId = useId()
  const principal = index === 0
  const number = formatNumber(index + 1)
  const path = (part: string) => `signers.${index}.${part}`
  const input = (
    part: 'title' | 'name' | 'nip',
    label: string,
    extra: { hint?: ReactNode; optional?: boolean; numeric?: boolean; autoComplete?: string }
  ) => (
    <FormField
      label={label}
      hint={extra.hint}
      error={errorAt(path(part))}
      optionalLabel={extra.optional ? t('templates.school_print.signers.optional') : undefined}
    >
      {(field) => (
        <input
          {...field}
          type="text"
          value={signer[part] ?? ''}
          inputMode={extra.numeric ? 'numeric' : undefined}
          autoComplete={extra.autoComplete ?? 'off'}
          maxLength={extra.numeric ? 24 : 200}
          onChange={(event) => onChange(part, event.target.value)}
          onBlur={() => onBlur(path(part))}
          className={cn(controlClass, extra.numeric && 'tabular-nums')}
          data-testid={`signer-${index}-${part}`}
        />
      )}
    </FormField>
  )

  return (
    <fieldset
      aria-labelledby={legendId}
      className="space-y-4 rounded-xl border bg-background p-4"
      data-testid={`signer-${index}`}
    >
      <div className="flex items-center justify-between gap-2">
        <p id={legendId} className="flex flex-wrap items-center gap-2 text-sm font-bold">
          <span className="flex size-7 items-center justify-center rounded-full bg-accent text-xs text-primary">
            {number}
          </span>
          {t('templates.school_print.signers.row', { number })}
          {principal && (
            <StatusChip tone="primary" icon="school">
              {t('templates.school_print.signers.principal')}
            </StatusChip>
          )}
        </p>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label={t('templates.school_print.signers.remove', { number })}
            onClick={onRemove}
            data-testid={`remove-signer-${index}`}
          >
            <Icon name="delete" size={16} />
          </Button>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {input('title', t('templates.school_print.signers.title_label'), {
          hint: principal
            ? t('templates.school_print.signers.title_hint_principal', { title: headTitle })
            : t('templates.school_print.signers.title_hint'),
        })}
        {input('name', t('templates.school_print.signers.name_label'), {
          hint: t('templates.school_print.signers.name_hint'),
          autoComplete: 'off',
        })}
        {input('nip', t('templates.school_print.signers.nip_label'), {
          hint: t('templates.school_print.signers.nip_hint'),
          optional: true,
          numeric: true,
        })}
      </div>
    </fieldset>
  )
}
