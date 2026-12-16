import { useEffect, useId, useRef, useState } from 'react'
import { router } from '@inertiajs/react'
import {
  TEXT_MAX,
  normaliseText,
  placeholderGaps,
  textLength,
  type TextProblem,
} from '~/components/configuration/text_draft'
import { previewRefusalOf } from '~/components/configuration/term_draft'
import { postText } from '~/components/configuration/text_parts'
import { Icon } from '~/components/icon'
import { Textarea } from '~/components/ui/textarea'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * The text editor shared by the console's Teks dan istilah (RS-75 part
 * b, D-583) and the school's Istilah (part c, D-584): the draft with its
 * local rules (empty, 2,000 characters, placeholder set), the server
 * checks on blur and save, the field with its counter and problems, and
 * "Lihat di layar asli". Each screen passes its own check and preview
 * routes; the words come from `texts.editor.*`.
 */

export type CheckState = 'idle' | 'checking' | 'ok' | 'failed'

/** "{nama}, {tanggal}" for a message. */
const nameList = (names: string[]) => names.map((name) => `{${name}}`).join(', ')

export type TextDraftState = ReturnType<typeof useTextDraft>

export function useTextDraft({
  textKey,
  initial,
  placeholders,
  checkPlaceholders,
  checkPath,
  readOnly,
  emptyMessage,
  checkContext,
}: {
  textKey: string
  initial: string
  /** The default's `{placeholder}` names; the draft keeps exactly these. */
  placeholders: readonly string[]
  /** False when there is no default to hold the draft to (an orphaned key). */
  checkPlaceholders: boolean
  /** `POST` JSON `{ key, value }` → `{ problems }`. */
  checkPath: string
  readOnly: boolean
  /** The empty draft's message, naming this screen's reset; `texts.editor.empty` by default. */
  emptyMessage?: string
  /** The console context the check is for (`konteks`), when not Nasional (D-590). */
  checkContext?: string
}) {
  const t = useT()
  const [draft, setDraftValue] = useState(initial)
  const [problems, setProblems] = useState<TextProblem[]>([])
  const [checked, setChecked] = useState<string | null>(null)
  const [checkState, setCheckState] = useState<CheckState>('idle')
  const [serverError, setServerError] = useState<string | null>(null)
  const checkAbort = useRef<AbortController | null>(null)
  useEffect(() => () => checkAbort.current?.abort(), [])

  const text = normaliseText(draft)
  const length = textLength(draft)
  const over = length - TEXT_MAX
  const gaps = checkPlaceholders
    ? placeholderGaps(placeholders, draft)
    : { missing: [] as string[], extra: [] as string[] }
  const empty = text === ''
  const localProblems = [
    ...(empty ? [emptyMessage ?? t('texts.editor.empty')] : []),
    ...(over > 0
      ? [t('texts.editor.too_long', { max: formatNumber(TEXT_MAX), count: formatNumber(over) })]
      : []),
    ...(gaps.missing.length > 0
      ? [t('texts.editor.placeholders_missing', { names: nameList(gaps.missing) })]
      : []),
    ...(gaps.extra.length > 0
      ? [t('texts.editor.placeholders_extra', { names: nameList(gaps.extra) })]
      : []),
  ]
  // Server problems belong to the text they were found in.
  const shownProblems = checked === text ? problems : []
  const allProblems = [
    ...localProblems,
    ...shownProblems.map((problem) => problem.message),
    ...(serverError ? [serverError] : []),
  ]

  /** The server's checks; the problems, or null when it did not answer. */
  const check = async (): Promise<TextProblem[] | null> => {
    if (text === '' || over > 0) return []
    checkAbort.current?.abort()
    const controller = new AbortController()
    checkAbort.current = controller
    setCheckState('checking')
    try {
      const body = checkContext
        ? { key: textKey, value: text, konteks: checkContext }
        : { key: textKey, value: text }
      const response = await postText(checkPath, body, controller.signal)
      if (!response.ok) throw new Error(`answered ${response.status}`)
      const answer = (await response.json()) as { problems?: TextProblem[] }
      const found = answer.problems ?? []
      setProblems(found)
      setChecked(text)
      setCheckState(found.length === 0 ? 'ok' : 'idle')
      return found
    } catch (error) {
      if ((error as Error).name === 'AbortError') return null
      setCheckState('failed')
      return null
    }
  }

  return {
    draft,
    text,
    length,
    over,
    gaps,
    empty,
    readOnly,
    localProblems,
    shownProblems,
    allProblems,
    checkState,
    check,
    setServerError,
    setDraft(value: string) {
      setDraftValue(value)
      setServerError(null)
      if (checkState !== 'checking') setCheckState('idle')
    },
    onBlur() {
      if (!readOnly && text !== checked) void check()
    },
    /** Problems the server sent with another answer (a refused preview). */
    adopt(found: TextProblem[]) {
      setProblems(found)
      setChecked(text)
    },
  }
}

/** The draft field: label, textarea, counter to 2,000, the check line and the problems. */
export function TextDraftField({
  state,
  label,
  hint,
  unchanged,
  onEdit,
}: {
  state: TextDraftState
  label: string
  hint: string
  /** Show "Teks baru masih sama…" (the draft would change nothing). */
  unchanged: boolean
  onEdit?: () => void
}) {
  const t = useT()
  const fieldId = useId()
  const problemsId = `${fieldId}-problems`
  const statusId = `${fieldId}-status`
  const { allProblems, length, over } = state
  return (
    <div className="space-y-1.5">
      <label htmlFor={fieldId} className="block text-sm font-semibold">
        {label}
      </label>
      <Textarea
        id={fieldId}
        value={state.draft}
        onChange={(event) => {
          state.setDraft(event.target.value)
          onEdit?.()
        }}
        onBlur={state.onBlur}
        rows={4}
        aria-invalid={allProblems.length > 0 ? true : undefined}
        aria-describedby={[`${fieldId}-hint`, statusId, allProblems.length > 0 ? problemsId : null]
          .filter(Boolean)
          .join(' ')}
        data-testid="text-draft"
      />
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <p id={`${fieldId}-hint`} className="min-w-0 flex-1 text-xs text-muted-foreground">
          {hint}
        </p>
        <p
          id={statusId}
          aria-live={length >= TEXT_MAX * 0.9 ? 'polite' : 'off'}
          className={cn(
            'text-xs tabular-nums',
            over > 0 ? 'font-semibold text-destructive' : 'text-muted-foreground'
          )}
          data-testid="text-counter"
        >
          {over > 0
            ? t('common.components.characters_over', { count: formatNumber(over) })
            : t('common.components.characters', {
                count: formatNumber(length),
                max: formatNumber(TEXT_MAX),
              })}
        </p>
      </div>
      <CheckLine state={state.checkState} hasProblems={state.shownProblems.length > 0} />
      {allProblems.length > 0 && (
        <div
          id={problemsId}
          className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2"
          data-testid="text-problems"
        >
          <p className="text-sm font-semibold text-destructive">
            {t('texts.editor.problems_title')}
          </p>
          <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-foreground">
            {allProblems.map((message, index) => (
              <li key={`${index}-${message}`}>{message}</li>
            ))}
          </ul>
        </div>
      )}
      {unchanged && !state.empty && state.localProblems.length === 0 && (
        <p className="text-xs text-muted-foreground">{t('texts.editor.no_change')}</p>
      )}
    </div>
  )
}

function CheckLine({ state, hasProblems }: { state: CheckState; hasProblems: boolean }) {
  const t = useT()
  if (state === 'checking') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
        <Icon name="loading" size={14} className="motion-safe:animate-spin" />
        {t('texts.editor.checking')}
      </p>
    )
  }
  if (state === 'ok' && !hasProblems) {
    return (
      <p className="flex items-center gap-1.5 text-xs text-success" role="status">
        <Icon name="success" size={14} />
        {t('texts.editor.check_ok')}
      </p>
    )
  }
  if (state === 'failed') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-warning" role="status">
        <Icon name="warning" size={14} />
        {t('texts.editor.check_failed')}
      </p>
    )
  }
  return null
}

type PreviewNote =
  { kind: 'failed' | 'fix' } | { kind: 'ready'; url: string } | { kind: 'refused'; message: string }

/**
 * "Lihat di layar asli": posts the draft to the preview route, opens
 * the `previewUrl` it answers in a new tab and reloads `textPreview` so
 * the banner shows here too. A refused draft (422) brings its problems
 * into the field; a refused preview (403 `{ problems }`) shows its
 * message under the button.
 */
export function useTextPreviewOpener(previewPath: string) {
  const [previewing, setPreviewing] = useState(false)
  const [note, setNote] = useState<PreviewNote | null>(null)

  const open = async (textKey: string, state: TextDraftState) => {
    setNote(null)
    if (state.localProblems.length > 0) {
      setNote({ kind: 'fix' })
      return
    }
    // Opened now, while the click still counts, so the browser does not block it.
    const tab = window.open('', '_blank')
    setPreviewing(true)
    try {
      const response = await postText(previewPath, { key: textKey, value: state.text })
      if (response.status === 422) {
        tab?.close()
        const body = (await response.json().catch(() => ({}))) as { problems?: TextProblem[] }
        if (body.problems) state.adopt(body.problems)
        setNote({ kind: 'fix' })
        return
      }
      if (response.status === 403) {
        tab?.close()
        const message = previewRefusalOf(await response.json().catch(() => null))
        setNote(message ? { kind: 'refused', message } : { kind: 'failed' })
        return
      }
      if (!response.ok) throw new Error(`answered ${response.status}`)
      const { previewUrl } = (await response.json()) as { previewUrl: string }
      if (tab) {
        tab.opener = null
        tab.location.href = previewUrl
      } else {
        setNote({ kind: 'ready', url: previewUrl })
      }
      router.reload({ only: ['textPreview'] })
    } catch {
      tab?.close()
      setNote({ kind: 'failed' })
    } finally {
      setPreviewing(false)
    }
  }

  return { previewing, note, open }
}

/** What happened to the last "Lihat di layar asli". */
export function PreviewNoteLine({ note }: { note: PreviewNote | null }) {
  const t = useT()
  if (note?.kind === 'refused') {
    return (
      <p
        className="text-sm font-medium text-destructive"
        role="alert"
        data-testid="preview-refused"
      >
        {note.message}
      </p>
    )
  }
  if (note?.kind === 'ready') {
    return (
      <p className="text-sm" role="status">
        {t('texts.editor.preview_ready')}{' '}
        <a
          href={note.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold text-primary underline-offset-4 hover:underline"
        >
          {t('texts.editor.preview_open_link')}
        </a>
      </p>
    )
  }
  if (note?.kind === 'failed' || note?.kind === 'fix') {
    return (
      <p className="text-sm font-medium text-destructive" role="alert">
        {t(
          note.kind === 'failed' ? 'texts.editor.preview_failed' : 'texts.editor.preview_needs_fix'
        )}
      </p>
    )
  }
  return null
}
