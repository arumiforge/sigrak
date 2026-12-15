import { usePage } from '@inertiajs/react'
import { Icon, type IconName } from '~/components/icon'
import { statusToneClass, type StatusTone } from '~/components/patterns/status_chip'
import {
  consoleContextOf,
  sourceStateOf,
  type SourceState,
  type SourceView,
} from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

const LOOK: Record<SourceState['state'], { icon: IconName; tone: StatusTone }> = {
  here: { icon: 'check', tone: 'primary' },
  inherited: { icon: 'arrow-down', tone: 'neutral' },
  default: { icon: 'sparkles', tone: 'neutral' },
  env: { icon: 'device', tone: 'warning' },
  locked: { icon: 'lock', tone: 'warning' },
}

/**
 * The words of a source for the open context (admin-panel.md §5, "Value
 * states"): "Diatur di sini", "Ikut Nasional", "Ikut Kabupaten Kudus",
 * "Bawaan SIGRAK", "Diatur di server", "Dikunci oleh Provinsi Jawa
 * Tengah". A label the server sends wins.
 */
export function useContextSourceText() {
  const t = useT()
  const context = consoleContextOf(usePage().props as Record<string, unknown>)
  return (source: SourceView) => {
    const state = sourceStateOf(source, context)
    if (source.label) return { state, text: source.label }
    const name =
      state.state === 'inherited' || state.state === 'locked'
        ? (state.name ?? t(`nav.context.source.levels.${state.level}`))
        : ''
    const text =
      state.state === 'inherited'
        ? t('nav.context.source.inherited', { name })
        : state.state === 'locked'
          ? t('nav.context.source.locked', { name })
          : t(`nav.context.source.${state.state}`)
    return { state, text }
  }
}

/**
 * The source badge of a setting in the console context: icon plus
 * words, the tone only reinforcing them. Locked and server values add
 * their one-line reason under the field (`ContextSourceNote`).
 */
export function ContextSourceBadge({
  source,
  className,
}: {
  source: SourceView
  className?: string
}) {
  const t = useT()
  const { state, text } = useContextSourceText()(source)
  const look = LOOK[state.state]
  return (
    <span
      data-testid="context-source"
      data-state={state.state}
      className={cn(
        'inline-flex min-h-7 max-w-full items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold leading-tight',
        statusToneClass[look.tone],
        className
      )}
    >
      <Icon name={look.icon} size={14} className="shrink-0" />
      <span className="sr-only">{t('nav.context.source.label')}: </span>
      <span className="break-words">{text}</span>
    </span>
  )
}

/** The reason a value cannot change here: set on the server, or locked above. */
export function ContextSourceNote({ source, id }: { source: SourceView; id?: string }) {
  const t = useT()
  const { state } = useContextSourceText()(source)
  if (state.state === 'env') {
    return (
      <p id={id} className="text-sm text-muted-foreground">
        {t('nav.context.source.env_note')}
      </p>
    )
  }
  if (state.state === 'locked') {
    return (
      <p id={id} className="text-sm text-muted-foreground">
        {t('nav.context.source.locked_note', {
          name: state.name ?? t(`nav.context.source.levels.${state.level}`),
        })}
      </p>
    )
  }
  return null
}
