import { useState } from 'react'
import { router, usePage } from '@inertiajs/react'
import {
  PREVIEW_END_PATH,
  segmentsOf,
  type TextPreview,
  type TextRow,
} from '~/components/configuration/text_draft'
import { Icon } from '~/components/icon'
import { StatusChip } from '~/components/patterns/status_chip'
import { Button } from '~/components/ui/button'
import { formatNumber, formatTime } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * Shared parts of Teks dan istilah (RS-75 part b, D-581, D-583): the
 * row's source and flag chips, a text with its placeholders as chips,
 * and the preview banner of the console layout.
 */

/**
 * "Diganti" or "Bawaan", and the flag of an override that waits for a
 * look. Below Nasional the source badge says where the text comes from,
 * so `nationalSource` false leaves only the term chip.
 */
export function TextStatusChips({
  row,
  nationalSource = true,
}: {
  row: TextRow
  nationalSource?: boolean
}) {
  const t = useT()
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      {!nationalSource ? null : row.status === 'default_changed' ? (
        <StatusChip tone="warning" icon>
          {t('texts.status.default_changed')}
        </StatusChip>
      ) : row.status === 'orphaned' ? (
        <StatusChip tone="neutral" icon="archive">
          {t('texts.status.orphaned')}
        </StatusChip>
      ) : row.globalText !== null ? (
        <StatusChip tone="primary" icon="edit">
          {t('texts.source.global')}
        </StatusChip>
      ) : (
        <StatusChip tone="neutral">{t('texts.source.default')}</StatusChip>
      )}
      {row.isTerm && (
        <StatusChip tone="info" icon="school">
          {t('texts.term_badge')}
        </StatusChip>
      )}
    </span>
  )
}

/**
 * The chips of a row at a Sekolah or Wilayah context (RS-83 part b):
 * a request that holds the term, the school's own term waiting for a
 * look, and "Bisa diubah di sini" on the few rows a Sekolah may change
 * (most texts there are read-only, which the page says once).
 */
export function ContextRowChips({
  row,
  editable,
  school,
}: {
  row: TextRow
  editable: boolean
  /** Only a Sekolah edits rows; a Wilayah edits none. */
  school: boolean
}) {
  const t = useT()
  const pending = row.pendingRequestId !== null && row.pendingRequestId !== undefined
  const flagged = row.schoolStatus === 'default_changed' || row.schoolStatus === 'orphaned'
  return (
    <>
      {pending && (
        <StatusChip tone="info" icon="calendar">
          {t('texts.context.pending_chip')}
        </StatusChip>
      )}
      {flagged && row.schoolStatus && (
        <StatusChip tone={row.schoolStatus === 'default_changed' ? 'warning' : 'neutral'} icon>
          {t(`texts.status.${row.schoolStatus}`)}
        </StatusChip>
      )}
      {school && editable && (
        <StatusChip tone="primary" icon="edit">
          {t('texts.context.editable_chip')}
        </StatusChip>
      )}
    </>
  )
}

/**
 * A text with each `{placeholder}` as a chip, as the editor's preview
 * of app texts shows it (D-583). Line breaks stay.
 */
export function TextWithChips({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn('break-words whitespace-pre-line', className)}>
      {segmentsOf(text).map((segment, index) =>
        segment.kind === 'text' ? (
          <span key={index}>{segment.value}</span>
        ) : (
          <PlaceholderChip key={index} name={segment.name} />
        )
      )}
    </span>
  )
}

/** One placeholder as a small chip; `missing` marks one the draft still lacks. */
export function PlaceholderChip({
  name,
  state,
}: {
  name: string
  /** In the list of required placeholders: present or still missing. */
  state?: 'present' | 'missing'
}) {
  const t = useT()
  const label =
    state === 'present'
      ? t('texts.editor.placeholder_present', { name: `{${name}}` })
      : state === 'missing'
        ? t('texts.editor.placeholder_missing', { name: `{${name}}` })
        : undefined
  return (
    <span
      className={cn(
        'mx-0.5 inline-flex items-center gap-1 rounded-md border px-1.5 py-px align-baseline font-mono text-xs',
        state === 'missing'
          ? 'border-destructive/40 bg-destructive-soft text-destructive'
          : 'border-primary/30 bg-accent text-primary'
      )}
      data-testid={`placeholder-${name}`}
      data-state={state}
    >
      {state && <Icon name={state === 'missing' ? 'warning' : 'check'} size={12} />}
      <span aria-hidden={label ? true : undefined}>{`{${name}}`}</span>
      {label && <span className="sr-only">{label}</span>}
    </span>
  )
}

/** The shared `textPreview` prop (D-583); null when no preview runs. */
export function useTextPreview(): TextPreview | null {
  const props = usePage().props as { textPreview?: TextPreview | null }
  return props.textPreview ?? null
}

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

/** POST JSON with the CSRF token like Inertia's own requests; the raw answer. */
export function postText(url: string, body: unknown, signal?: AbortSignal) {
  return fetch(url, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': xsrfToken(),
    },
    credentials: 'same-origin',
    body: JSON.stringify(body),
    signal,
  })
}

/**
 * Under the header while this person previews new texts: the console
 * (staff, D-583) and the school app (a member's draft terms, D-584).
 * How many texts, until when, and "Akhiri pratinjau". Ending posts to
 * `endPath` and reloads the page so the real texts come back.
 */
export function TextPreviewBanner({ endPath = PREVIEW_END_PATH }: { endPath?: string }) {
  const t = useT()
  const preview = useTextPreview()
  const [ending, setEnding] = useState(false)
  const [failed, setFailed] = useState(false)
  if (!preview) return null

  const end = async () => {
    setEnding(true)
    setFailed(false)
    try {
      const response = await postText(endPath, {})
      if (!response.ok) throw new Error(`answered ${response.status}`)
      router.reload({ onFinish: () => setEnding(false) })
    } catch {
      setEnding(false)
      setFailed(true)
    }
  }

  return (
    <div
      role="status"
      className="border-b border-info/30 bg-info-soft"
      data-testid="text-preview-banner"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:gap-4 lg:px-6">
        <div className="min-w-0 flex-1 text-sm">
          <p className="flex items-start gap-2">
            <Icon name="eye" className="mt-0.5 shrink-0 text-info" />
            <span className="min-w-0 break-words">
              {t('nav.text_preview.banner_body', {
                count: formatNumber(preview.keys.length),
                time: formatTime(preview.expiresAt),
              })}
            </span>
          </p>
          {failed && (
            <p className="mt-1 pl-7 font-medium text-destructive" role="alert">
              {t('nav.text_preview.end_failed_note')}
            </p>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          loading={ending}
          onClick={() => void end()}
          data-testid="end-text-preview"
        >
          {t('nav.text_preview.end')}
        </Button>
      </div>
    </div>
  )
}
