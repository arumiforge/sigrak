import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { cn } from '~/lib/utils'

/**
 * The username format (D-681), the same rule as `USERNAME_PATTERN` in
 * app/accounts/usernames.ts and the `users` CHECK; checked here first so
 * a malformed name costs no request.
 */
const USERNAME_PATTERN = /^[a-z][a-z0-9._-]{2,29}$/

/** Wait after the last keystroke before asking the server. */
const DEBOUNCE_MS = 450

type Answer = { suggestion: string | null; valid: boolean | null; available: boolean | null }
type Reply = { kind: 'ok'; answer: Answer } | { kind: 'too_many' } | { kind: 'failed' }

type Status =
  'idle' | 'suggested' | 'checking' | 'available' | 'taken' | 'invalid' | 'too_many' | 'failed'

async function ask(endpoint: string, query: Record<string, string>, signal: AbortSignal) {
  const params = new URLSearchParams(query)
  try {
    const response = await fetch(`${endpoint}?${params}`, {
      headers: { Accept: 'application/json' },
      credentials: 'same-origin',
      signal,
    })
    if (response.status === 429) return { kind: 'too_many' } satisfies Reply
    if (!response.ok) return { kind: 'failed' } satisfies Reply
    return { kind: 'ok', answer: (await response.json()) as Answer } satisfies Reply
  } catch (error) {
    if (signal.aborted) return null
    void error
    return { kind: 'failed' } satisfies Reply
  }
}

/**
 * Nama pengguna with a suggestion and an availability check (D-681).
 * While the person has not typed in it, the field follows the name
 * (`personName`) with the server's free suggestion (`?nama=`); once they
 * type, each pause checks the format here and then the availability
 * (`?nama_pengguna=`), and a taken name offers the suggestion as a
 * button. The status line is a polite live region. The check only
 * helps: the server checks again on save and its error (`error`) wins.
 * Too many checks (429) or a failed request say so and leave the form
 * usable.
 */
export function UsernameField({
  endpoint,
  personName,
  initial = null,
  error,
  name = 'username',
  autoComplete = 'off',
}: {
  /** `/guru/nama-pengguna`, `/sekolah/{id}/nama-pengguna` or `/undangan/{token}/nama-pengguna`. */
  endpoint: string
  personName: string
  /** A suggestion the page already has (the invitation page). */
  initial?: string | null
  error?: string
  name?: string
  /** `username` where the person makes their own account, so a password manager saves it. */
  autoComplete?: string
}) {
  const t = useT()
  const [value, setValue] = useState(initial ?? '')
  const [typed, setTyped] = useState(false)
  const [suggestion, setSuggestion] = useState<string | null>(initial)
  // A failed suggestion request while the field follows the name.
  const [suggestProblem, setSuggestProblem] = useState<'too_many' | 'failed' | null>(null)
  // The server's answer for one typed value; any other value is still being checked.
  const [checked, setChecked] = useState<{ value: string; status: Status } | null>(null)

  const needsCheck = typed && value !== '' && USERNAME_PATTERN.test(value) && value !== suggestion
  const status: Status = !typed
    ? (suggestProblem ?? (value && value === suggestion ? 'suggested' : 'idle'))
    : value === ''
      ? 'idle'
      : !USERNAME_PATTERN.test(value)
        ? 'invalid'
        : value === suggestion
          ? 'suggested'
          : checked?.value === value
            ? checked.status
            : 'checking'

  // Follow the name with a suggestion until the person types their own.
  useEffect(() => {
    if (typed) return
    const personNameTrimmed = personName.trim()
    if (personNameTrimmed.length < 2) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      const reply = await ask(endpoint, { nama: personNameTrimmed }, controller.signal)
      if (!reply) return
      if (reply.kind !== 'ok') {
        setSuggestProblem(reply.kind)
        return
      }
      setSuggestProblem(null)
      if (reply.answer.suggestion) {
        setSuggestion(reply.answer.suggestion)
        setValue(reply.answer.suggestion)
      }
    }, DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [endpoint, personName, typed])

  // Check what the person typed, after a pause.
  useEffect(() => {
    if (!needsCheck) return
    const controller = new AbortController()
    const query: Record<string, string> = { nama_pengguna: value }
    if (personName.trim().length >= 2) query.nama = personName.trim()
    const timer = setTimeout(async () => {
      const reply = await ask(endpoint, query, controller.signal)
      if (!reply) return
      if (reply.kind !== 'ok') {
        setChecked({ value, status: reply.kind })
        return
      }
      if (reply.answer.suggestion && reply.answer.suggestion !== value) {
        setSuggestion(reply.answer.suggestion)
      }
      setChecked({
        value,
        status:
          reply.answer.valid === false ? 'invalid' : reply.answer.available ? 'available' : 'taken',
      })
    }, DEBOUNCE_MS)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
    // `personName` is read, not watched: only typing starts a check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [endpoint, value, needsCheck])

  const applySuggestion = () => {
    if (suggestion) setValue(suggestion)
  }

  const message = statusMessage(status, t)
  const good = status === 'available' || status === 'suggested'
  const bad = status === 'taken' || status === 'invalid'

  return (
    <FormField label={t('auth.fields.username')} hint={t('accounts.username.hint')} error={error}>
      {(field) => (
        <div className="space-y-2">
          <div className="relative">
            <input
              {...field}
              name={name}
              value={value}
              onChange={(event) => {
                setTyped(true)
                setValue(event.target.value.toLowerCase().replace(/\s+/g, ''))
              }}
              required
              maxLength={30}
              autoComplete={autoComplete}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              aria-invalid={field['aria-invalid'] ?? (bad ? true : undefined)}
              className={cn(controlClass, 'h-11 pr-11 font-mono')}
            />
            <span className="pointer-events-none absolute inset-y-0 right-0 flex w-11 items-center justify-center">
              {status === 'checking' ? (
                <Icon name="loading" size={18} className="animate-spin text-muted-foreground" />
              ) : good ? (
                <Icon name="success" size={18} className="text-success" />
              ) : bad ? (
                <Icon name="error" size={18} className="text-destructive" />
              ) : null}
            </span>
          </div>
          <div role="status" aria-live="polite" className="min-h-5 text-sm">
            <AnimatePresence mode="wait" initial={false}>
              {message && (
                <motion.p
                  key={status}
                  variants={variants.fade}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className={cn(
                    'flex flex-wrap items-center gap-x-2 gap-y-1',
                    bad ? 'text-destructive' : 'text-muted-foreground'
                  )}
                  data-testid="username-status"
                >
                  <span>{message}</span>
                  {status === 'taken' && suggestion && suggestion !== value && (
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="px-0 font-mono"
                      onClick={applySuggestion}
                    >
                      {t('accounts.username.use_suggestion', { username: suggestion })}
                    </Button>
                  )}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </FormField>
  )
}

function statusMessage(status: Status, t: ReturnType<typeof useT>): string | null {
  switch (status) {
    case 'suggested':
      return t('accounts.username.suggested')
    case 'checking':
      return t('accounts.username.checking')
    case 'available':
      return t('accounts.username.available')
    case 'taken':
      return t('accounts.username.taken')
    case 'invalid':
      return t('accounts.username.invalid')
    case 'too_many':
      return t('accounts.username.too_many')
    case 'failed':
      return t('accounts.username.check_failed')
    default:
      return null
  }
}
