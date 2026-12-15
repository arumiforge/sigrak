import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  PREVIEW_PATH,
  normaliseBody,
  type TemplateBody,
  type TemplateProblem,
} from '~/components/configuration/template_draft'
import { Icon } from '~/components/icon'
import { Button } from '~/components/ui/button'
import { Skeleton } from '~/components/ui/skeleton'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * The sample page of the print frame (RS-76 part b, D-586): the server
 * compiles the frame with the draft parts and a neutral sample body (no
 * pupil data) and answers a PNG. Used by the console editor of a frame
 * part and by "Kop dan tanda tangan" in Pengaturan sekolah. A refused
 * draft (422) brings its problems back; any other failure shows a retry.
 */

export type SamplePageState = 'idle' | 'loading' | 'ready' | 'needs_fix' | 'failed'

export type SamplePage = {
  state: SamplePageState
  /** The last good image; kept while a newer one loads, so the pane does not jump. */
  image: string | null
  /** The refusal's messages (422), already in Indonesian. */
  problems: TemplateProblem[]
}

function xsrfToken() {
  const cookie = document.cookie.split('; ').find((part) => part.startsWith('XSRF-TOKEN='))
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : ''
}

/** POST a JSON body or a multipart form with the CSRF token like Inertia's own requests. */
export function postPreview(url: string, body: FormData | unknown, signal?: AbortSignal) {
  const form = body instanceof FormData
  return fetch(url, {
    method: 'POST',
    headers: {
      'Accept': 'application/json',
      ...(form ? {} : { 'Content-Type': 'application/json' }),
      'X-XSRF-TOKEN': xsrfToken(),
    },
    credentials: 'same-origin',
    body: form ? body : JSON.stringify(body),
    signal,
  })
}

/** Reads `{ image }` or the 422 `{ problems }` of a preview answer. */
async function readAnswer(
  response: Response
): Promise<{ image: string } | { problems: TemplateProblem[] }> {
  if (response.status === 422) {
    const refusal = (await response.json().catch(() => ({}))) as { problems?: TemplateProblem[] }
    return { problems: refusal.problems ?? [] }
  }
  if (!response.ok) throw new Error(`answered ${response.status}`)
  const answer = (await response.json()) as { image?: unknown }
  if (typeof answer.image !== 'string' || !answer.image.startsWith('data:image/png;base64,')) {
    throw new Error('no image')
  }
  return { image: answer.image }
}

/**
 * Runs one preview request at a time: a newer request aborts the older
 * one, and the last good image stays until the new one arrives.
 */
export function useSamplePage(initial: SamplePageState = 'idle') {
  const [page, setPage] = useState<SamplePage>({ state: initial, image: null, problems: [] })
  const running = useRef<AbortController | null>(null)
  useEffect(() => () => running.current?.abort(), [])

  const run = async (url: string, body: FormData | unknown) => {
    running.current?.abort()
    const controller = new AbortController()
    running.current = controller
    setPage((current) => ({ ...current, state: 'loading' }))
    try {
      const answer = await readAnswer(await postPreview(url, body, controller.signal))
      if ('image' in answer) {
        setPage({ state: 'ready', image: answer.image, problems: [] })
        return { problems: [] as TemplateProblem[] }
      }
      setPage((current) => ({ ...current, state: 'needs_fix', problems: answer.problems }))
      return { problems: answer.problems }
    } catch (error) {
      if ((error as Error).name === 'AbortError') return null
      setPage((current) => ({ ...current, state: 'failed', problems: [] }))
      return null
    }
  }

  const stop = () => {
    running.current?.abort()
    setPage((current) =>
      current.state === 'loading'
        ? { ...current, state: current.image ? 'ready' : 'idle' }
        : current
    )
  }

  return { page, run, stop }
}

/**
 * The console preview of a frame part (`POST /templat/pratinjau` with a
 * document key): compiled a moment after the last keystroke, never
 * while the draft has local problems (the server would refuse it).
 */
export function useDocumentPartPreview({
  templateKey,
  body,
  blocked,
  onRefused,
}: {
  templateKey: string
  body: TemplateBody
  blocked: boolean
  onRefused?: (problems: TemplateProblem[], body: string) => void
}) {
  const { page, run } = useSamplePage('loading')
  const key = JSON.stringify(normaliseBody(body))
  const [attempt, setAttempt] = useState(0)
  const refused = useRef(onRefused)
  useEffect(() => {
    refused.current = onRefused
  })
  const runRef = useRef(run)
  useEffect(() => {
    runRef.current = run
  })

  useEffect(() => {
    if (blocked) return
    const timer = window.setTimeout(async () => {
      const answer = await runRef.current(PREVIEW_PATH, {
        key: templateKey,
        body: JSON.parse(key) as TemplateBody,
      })
      if (answer && answer.problems.length > 0) refused.current?.(answer.problems, key)
    }, 700)
    return () => window.clearTimeout(timer)
  }, [templateKey, key, blocked, attempt])

  return {
    // A draft with local problems is never sent; the last good image stays under the note.
    page: blocked ? { ...page, state: 'needs_fix' as const } : page,
    retry: () => setAttempt((value) => value + 1),
  }
}

/**
 * The sample page as an A4 sheet: a skeleton of the page while the
 * first image loads, the image (dimmed with a spinner while a newer one
 * loads), a plain note when the draft needs fixing, and a retry when the
 * server could not make it.
 */
export function SamplePagePreview({
  page,
  onRetry,
  idleHint,
  className,
}: {
  page: SamplePage
  onRetry?: () => void
  /** Shown before the first preview is asked for. */
  idleHint?: string
  className?: string
}) {
  const t = useT()
  const { state, image } = page
  return (
    <div className={cn('space-y-2', className)} data-testid="sample-page">
      <figure
        aria-label={t('templates.documents.preview.label')}
        aria-busy={state === 'loading' || undefined}
        className="relative mx-auto aspect-[210/297] w-full max-w-md overflow-hidden rounded-lg border bg-card shadow-md"
      >
        <AnimatePresence initial={false}>
          {image ? (
            <motion.img
              key={image}
              src={image}
              alt={t('templates.documents.preview.alt')}
              className={cn(
                'absolute inset-0 size-full object-contain transition-opacity duration-(--duration-fast)',
                state === 'loading' && 'opacity-60'
              )}
              variants={variants.fade}
              initial="hidden"
              animate="visible"
              exit="exit"
              data-testid="sample-page-image"
            />
          ) : state === 'loading' ? (
            <PageSkeleton key="skeleton" />
          ) : (
            <motion.div
              key="poster"
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-muted/50 p-6 text-center"
              variants={variants.fade}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              <span className="flex size-12 items-center justify-center rounded-full bg-accent text-primary">
                <Icon name="printer" size={24} />
              </span>
              <p className="max-w-60 text-sm text-muted-foreground">
                {idleHint ?? t('templates.documents.preview.idle')}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
        {state === 'loading' && image && (
          <span className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full border bg-card/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-xs backdrop-blur">
            <Icon name="loading" size={14} className="motion-safe:animate-spin" />
            {t('templates.documents.preview.updating')}
          </span>
        )}
      </figure>
      <PreviewStatusLine state={state} onRetry={onRetry} />
    </div>
  )
}

function PageSkeleton() {
  return (
    <motion.div
      className="absolute inset-0 space-y-4 p-[8%]"
      variants={variants.fade}
      initial="hidden"
      animate="visible"
      exit="exit"
      aria-hidden
    >
      <Skeleton className="h-[9%] w-full" />
      <Skeleton className="mx-auto h-4 w-1/2" />
      <div className="space-y-2 pt-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-11/12" />
        <Skeleton className="h-3 w-4/5" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-3/4" />
      </div>
      <div className="grid grid-cols-2 gap-6 pt-8">
        <Skeleton className="h-16" />
        <Skeleton className="h-16" />
      </div>
    </motion.div>
  )
}

function PreviewStatusLine({ state, onRetry }: { state: SamplePageState; onRetry?: () => void }) {
  const t = useT()
  if (state === 'loading') {
    return (
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground" role="status">
        <Icon name="loading" size={14} className="motion-safe:animate-spin" />
        {t('templates.documents.preview.loading')}
      </p>
    )
  }
  if (state === 'needs_fix') {
    return (
      <p className="flex items-start gap-1.5 text-xs text-warning" role="status">
        <Icon name="warning" size={14} className="mt-0.5 shrink-0" />
        {t('templates.documents.preview.needs_fix')}
      </p>
    )
  }
  if (state === 'failed') {
    return (
      <div
        className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-warning"
        role="status"
        data-testid="sample-page-failed"
      >
        <span className="flex items-start gap-1.5">
          <Icon name="warning" size={14} className="mt-0.5 shrink-0" />
          {t('templates.documents.preview.failed')}
        </span>
        {onRetry && (
          <Button type="button" variant="outline" size="sm" onClick={onRetry}>
            <Icon name="undo" size={14} />
            {t('templates.documents.preview.retry')}
          </Button>
        )}
      </div>
    )
  }
  return null
}
