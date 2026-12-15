import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { motion } from 'motion/react'
import {
  CHECK_PATH,
  PREVIEW_PATH,
  TEMPLATE_TEXT_MAX,
  cloneBody,
  insertField,
  isEmailBody,
  isSignatureBody,
  localPreviewOf,
  localProblemsOf,
  normaliseBody,
  normaliseText,
  textAt,
  textsOf,
  withText,
  type LocalProblem,
  type Segment,
  type TemplateBody,
  type TemplateField,
  type TemplateProblem,
} from '~/components/configuration/template_draft'
import { postText } from '~/components/configuration/text_parts'
import { Icon } from '~/components/icon'
import { Textarea } from '~/components/ui/textarea'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { press } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * The template editor's state and parts (RS-76 parts a and b, D-585, D-586): the
 * draft body, the local rules and the server checks (on blur and save,
 * problems per text), "Sisipkan isian" at the caret of the last text
 * field, and the live preview, with a real record when one is picked.
 */

export type CheckState = 'idle' | 'checking' | 'ok' | 'failed'

const bodyKey = (body: TemplateBody) => JSON.stringify(normaliseBody(body))

/** `{a}, {b}` for a message. */
const nameList = (names: string[]) => names.map((name) => `{${name}}`).join(', ')

/** The local problems in words, by path (`null` for the whole template). */
export function useProblemWords() {
  const t = useT()
  return (problem: LocalProblem): string => {
    switch (problem.rule) {
      case 'empty':
        return t(
          problem.path.startsWith('paragraphs.') || problem.path.startsWith('footnotes.')
            ? 'templates.problems.empty'
            : 'templates.problems.empty_required'
        )
      case 'too_long':
        return t('templates.problems.too_long', {
          max: formatNumber(TEMPLATE_TEXT_MAX),
          count: formatNumber(problem.count),
        })
      case 'malformed_field':
        return t('templates.problems.malformed_field', { example: '{nama_field}' })
      case 'unknown_field':
        return t('templates.problems.unknown_field', { names: nameList(problem.names) })
      case 'required_field':
        return t('templates.problems.required_field', { names: nameList(problem.names) })
      case 'no_paragraph':
        return t('templates.problems.no_paragraph')
    }
  }
}

export type TemplateDraftState = ReturnType<typeof useTemplateDraft>

export function useTemplateDraft({
  templateKey,
  initial,
  fields,
}: {
  templateKey: string
  initial: TemplateBody
  fields: readonly TemplateField[]
}) {
  const words = useProblemWords()
  const [draft, setDraftValue] = useState<TemplateBody>(() => cloneBody(initial))
  const [problems, setProblems] = useState<TemplateProblem[]>([])
  const [checked, setChecked] = useState<string | null>(null)
  const [checkState, setCheckState] = useState<CheckState>('idle')
  const [serverErrors, setServerErrors] = useState<Record<string, string>>({})
  const checkAbort = useRef<AbortController | null>(null)
  useEffect(() => () => checkAbort.current?.abort(), [])

  const current = bodyKey(draft)
  const local = localProblemsOf(draft, fields)
  // Server problems belong to the body they were found in.
  const shown = checked === current ? problems : []

  /** Messages for one text: local first, then the server's, then a refusal on save. */
  const problemsAt = (path: string) => [
    ...local.filter((problem) => problem.path === path).map(words),
    ...shown.filter((problem) => problem.path === path).map((problem) => problem.message),
    ...(serverErrors[`body.${path}`] ? [serverErrors[`body.${path}`]] : []),
  ]
  const paths = new Set(textsOf(draft).map((entry) => entry.path))
  /** Messages about the whole template, or a path this draft no longer has. */
  const generalProblems = [
    ...local.filter((problem) => problem.path === null).map(words),
    ...shown.filter((problem) => !paths.has(problem.path)).map((problem) => problem.message),
    ...Object.entries(serverErrors)
      .filter(
        ([name]) => name === 'body' || name === 'key' || name === 'level' || name === 'region_id'
      )
      .map(([, message]) => message),
  ]
  const problemCount =
    local.length +
    shown.length +
    Object.keys(serverErrors).filter((name) => name !== 'starts_at').length

  /** The server's checks; the problems, or null when it did not answer. */
  const check = async (): Promise<TemplateProblem[] | null> => {
    if (local.length > 0) return []
    checkAbort.current?.abort()
    const controller = new AbortController()
    checkAbort.current = controller
    const sent = current
    setCheckState('checking')
    try {
      const response = await postText(
        CHECK_PATH,
        { key: templateKey, body: normaliseBody(draft) },
        controller.signal
      )
      if (!response.ok) throw new Error(`answered ${response.status}`)
      const answer = (await response.json()) as { problems?: TemplateProblem[] }
      const found = answer.problems ?? []
      setProblems(found)
      setChecked(sent)
      setCheckState(found.length === 0 ? 'ok' : 'idle')
      return found
    } catch (error) {
      if ((error as Error).name === 'AbortError') return null
      setCheckState('failed')
      return null
    }
  }

  const setDraft = (next: TemplateBody) => {
    setDraftValue(next)
    setServerErrors({})
    if (checkState !== 'checking') setCheckState('idle')
  }

  return {
    draft,
    current,
    local,
    shownProblems: shown,
    problemsAt,
    generalProblems,
    problemCount,
    checkState,
    serverErrors,
    setServerErrors,
    check,
    setDraft,
    setText: (path: string, value: string) => setDraft(withText(draft, path, value)),
    onBlur() {
      if (current !== checked) void check()
    },
    /** Problems the server sent with another answer (a refused preview). */
    adopt(found: TemplateProblem[], body: string) {
      setProblems(found)
      setChecked(body)
    },
  }
}

/**
 * "Sisipkan isian": remembers the last text field and its caret, and
 * puts a field there. Without a field in focus yet it goes to the end of
 * the first paragraph (or the WhatsApp text).
 */
export function useFieldInserter(state: TemplateDraftState) {
  const controls = useRef(new Map<string, HTMLInputElement | HTMLTextAreaElement>())
  const lastPath = useRef<string | null>(null)

  const register = (path: string) => (element: HTMLInputElement | HTMLTextAreaElement | null) => {
    if (element) controls.current.set(path, element)
    else controls.current.delete(path)
  }

  const insert = (name: string) => {
    const { draft } = state
    const fallback = isEmailBody(draft)
      ? draft.paragraphs.length > 0
        ? 'paragraphs.0'
        : 'heading'
      : isSignatureBody(draft)
        ? 'placeDate'
        : 'text'
    const path =
      lastPath.current && textAt(draft, lastPath.current) !== null ? lastPath.current : fallback
    const text = textAt(draft, path) ?? ''
    const element = controls.current.get(path)
    const start = element?.selectionStart ?? text.length
    const end = element?.selectionEnd ?? text.length
    const next = insertField(text, start, end, name)
    state.setText(path, next.text)
    lastPath.current = path
    window.requestAnimationFrame(() => {
      const control = controls.current.get(path)
      if (!control) return
      control.focus()
      control.setSelectionRange(next.caret, next.caret)
    })
  }

  return {
    register,
    insert,
    onFocus: (path: string) => () => {
      lastPath.current = path
    },
  }
}

/** The field chips to insert, required ones marked. */
export function FieldPicker({
  fields,
  onInsert,
  hint,
}: {
  fields: readonly TemplateField[]
  onInsert: (name: string) => void
  /** How the fields are filled in; a message's by default. */
  hint?: string
}) {
  const t = useT()
  const hasRequired = fields.some((field) => field.required)
  return (
    <section aria-labelledby="fields-title" className="space-y-2" data-testid="field-picker">
      <h3 id="fields-title" className="text-sm font-semibold">
        {t('templates.editor.fields_title')}
      </h3>
      {fields.length === 0 ? (
        <p className="text-sm text-muted-foreground">{t('templates.editor.no_fields')}</p>
      ) : (
        <>
          <ul className="flex flex-wrap gap-1.5">
            {fields.map((field) => (
              <li key={field.name}>
                <motion.button
                  type="button"
                  whileTap={press}
                  // Keeps the caret in the text field the chip goes into.
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => onInsert(field.name)}
                  aria-label={t('templates.editor.field_insert', { label: field.label })}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-primary/30 bg-accent px-3 text-sm font-semibold text-primary transition-colors hover:border-primary/60 md:min-h-9"
                  data-testid={`insert-${field.name}`}
                >
                  <Icon name="add" size={14} />
                  <span>{field.label}</span>
                  <span className="font-mono text-xs font-normal text-muted-foreground">{`{${field.name}}`}</span>
                  {field.required && (
                    <span className="rounded-sm bg-card px-1 text-xs font-semibold text-foreground">
                      {t('templates.editor.field_required')}
                    </span>
                  )}
                </motion.button>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            {hint ?? t('templates.editor.fields_hint')}
            {hasRequired && <> {t('templates.editor.field_required_note')}</>}
          </p>
        </>
      )}
    </section>
  )
}

/** One text of the body: label, input or textarea, counter, and its problems. */
export function BodyTextField({
  path,
  label,
  hint,
  value,
  multiline = false,
  problems,
  onChange,
  onBlur,
  onFocus,
  controlRef,
  action,
}: {
  path: string
  label: string
  hint?: string
  value: string
  multiline?: boolean
  problems: string[]
  onChange: (value: string) => void
  onBlur: () => void
  onFocus: () => void
  controlRef: (element: HTMLInputElement | HTMLTextAreaElement | null) => void
  /** A button next to the label (remove a paragraph). */
  action?: ReactNode
}) {
  const t = useT()
  const id = useId()
  const length = normaliseText(value).length
  const over = length - TEMPLATE_TEXT_MAX
  const describedBy = [
    hint ? `${id}-hint` : null,
    `${id}-count`,
    problems.length > 0 ? `${id}-problems` : null,
  ]
    .filter(Boolean)
    .join(' ')
  const shared = {
    'id': id,
    value,
    onBlur,
    onFocus,
    'aria-invalid': problems.length > 0 ? (true as const) : undefined,
    'aria-describedby': describedBy,
    'data-testid': `body-${path}`,
  }
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        {action}
      </div>
      {multiline ? (
        <Textarea
          {...shared}
          ref={controlRef}
          rows={3}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          {...shared}
          ref={controlRef}
          type="text"
          onChange={(event) => onChange(event.target.value)}
          className={cn(
            'block min-h-11 w-full rounded-md border border-input bg-card px-3 text-base text-foreground shadow-xs outline-none',
            'transition-colors hover:border-foreground/70 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/25',
            'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/20'
          )}
        />
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        {hint ? (
          <p id={`${id}-hint`} className="min-w-0 flex-1 text-xs text-muted-foreground">
            {hint}
          </p>
        ) : (
          <span />
        )}
        <p
          id={`${id}-count`}
          aria-live={length >= TEMPLATE_TEXT_MAX * 0.9 ? 'polite' : 'off'}
          className={cn(
            'text-xs tabular-nums',
            over > 0 ? 'font-semibold text-destructive' : 'text-muted-foreground'
          )}
        >
          {over > 0
            ? t('templates.editor.characters_over', { count: formatNumber(over) })
            : t('templates.editor.characters', {
                count: formatNumber(length),
                max: formatNumber(TEMPLATE_TEXT_MAX),
              })}
        </p>
      </div>
      {problems.length > 0 && (
        <ul
          id={`${id}-problems`}
          className="space-y-0.5 text-sm text-destructive"
          data-testid={`problems-${path}`}
        >
          {problems.map((message, index) => (
            <li key={`${index}-${message}`} className="flex items-start gap-1.5">
              <Icon name="warning" size={14} className="mt-0.5 shrink-0" />
              <span>{message}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** The check line under the editor: checking, passed, or could not run. */
export function CheckLine({ state, hasProblems }: { state: CheckState; hasProblems: boolean }) {
  const t = useT()
  if (state === 'checking') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
        <Icon name="loading" size={14} className="motion-safe:animate-spin" />
        {t('templates.editor.checking')}
      </p>
    )
  }
  if (state === 'ok' && !hasProblems) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-success" role="status">
        <Icon name="success" size={14} />
        {t('templates.editor.check_ok')}
      </p>
    )
  }
  if (state === 'failed') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-warning" role="status">
        <Icon name="warning" size={14} />
        {t('templates.editor.check_failed')}
      </p>
    )
  }
  return null
}

export type PreviewNote = 'loading' | 'failed' | 'needs_fix' | 'with_record' | null

/**
 * The live preview. Without a record the fields show as chips, built
 * here as the draft changes. With a record picked in "Pratinjau untuk"
 * the server fills them (`POST /templat/pratinjau`), a moment after the
 * last keystroke; a refused draft (422) brings its problems into the
 * editor, and until it answers the chips stay.
 */
export function useTemplatePreview({
  templateKey,
  body,
  fields,
  recordId,
  blocked,
  onRefused,
}: {
  templateKey: string
  body: TemplateBody
  fields: readonly TemplateField[]
  recordId: string
  /** Local problems: the server would refuse it, so it is not asked. */
  blocked: boolean
  onRefused?: (problems: TemplateProblem[], body: string) => void
}) {
  const local = localPreviewOf(body, fields)
  const key = bodyKey(body)
  const want = `${recordId}:${key}`
  /** The last answer, for the record and body it was asked for. */
  const [result, setResult] = useState<{
    for: string
    kind: 'done' | 'failed' | 'needs_fix'
    preview: Record<string, Segment[]> | null
    withRecord: boolean
  } | null>(null)
  const refused = useRef(onRefused)
  useEffect(() => {
    refused.current = onRefused
  })

  useEffect(() => {
    if (!recordId || blocked) return
    const asked = `${recordId}:${key}`
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const response = await postText(
          PREVIEW_PATH,
          {
            key: templateKey,
            body: JSON.parse(key) as TemplateBody,
            recordId: Number.isNaN(Number(recordId)) ? recordId : Number(recordId),
          },
          controller.signal
        )
        if (response.status === 422) {
          const refusal = (await response.json().catch(() => ({}))) as {
            problems?: TemplateProblem[]
          }
          if (refusal.problems) refused.current?.(refusal.problems, key)
          setResult({ for: asked, kind: 'needs_fix', preview: null, withRecord: false })
          return
        }
        if (!response.ok) throw new Error(`answered ${response.status}`)
        const answer = (await response.json()) as {
          preview: Record<string, Segment[]>
          withRecord: boolean
        }
        setResult({
          for: asked,
          kind: 'done',
          preview: answer.preview,
          withRecord: answer.withRecord,
        })
      } catch (error) {
        if ((error as Error).name === 'AbortError') return
        setResult({ for: asked, kind: 'failed', preview: null, withRecord: false })
      }
    }, 400)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [templateKey, key, recordId, blocked])

  const current = recordId && result?.for === want ? result : null
  const note: PreviewNote = !recordId
    ? null
    : blocked
      ? 'needs_fix'
      : !current
        ? 'loading'
        : current.kind === 'done'
          ? current.withRecord
            ? 'with_record'
            : null
          : current.kind
  const filled = !blocked && current?.preview ? current.preview : null
  return { preview: filled ? { ...local, ...filled } : local, note }
}

/** What the preview with a record is doing, under the picker. */
export function PreviewNoteLine({ note }: { note: PreviewNote }) {
  const t = useT()
  if (!note) return null
  if (note === 'loading') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
        <Icon name="loading" size={14} className="motion-safe:animate-spin" />
        {t('templates.preview.loading')}
      </p>
    )
  }
  if (note === 'with_record') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
        <Icon name="info" size={14} />
        {t('templates.preview.with_record')}
      </p>
    )
  }
  return (
    <p className="flex items-center gap-1.5 text-xs text-warning" role="status">
      <Icon name="warning" size={14} />
      {t(note === 'failed' ? 'templates.preview.failed' : 'templates.preview.needs_fix')}
    </p>
  )
}
