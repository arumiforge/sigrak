import { useCallback, useMemo, useState } from 'react'
import { Link, router, usePage } from '@inertiajs/react'
import type { RequestPayload } from '@inertiajs/core'
import { toast } from 'sonner'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import {
  CARDS_COLUMN,
  DESKTOP_COLUMNS,
  EditorFilteredEmpty,
  EditorToolbar,
  GroupNav,
  GroupSections,
  PhoneGroups,
  scrollToField,
  useSearchHighlight,
} from '~/components/settings_editor/editor_parts'
import { EditsBar } from '~/components/settings_editor/edits_bar'
import { SettingCard, useProblemText } from '~/components/settings_editor/setting_card'
import {
  EMPTY_FILTERS,
  MAX_ITEMS,
  changedKeys,
  dirtyGroups,
  draftOf,
  editorPropsOf,
  errorsByKey,
  filterFields,
  groupFields,
  hasFilters,
  problemsOf,
  type Edit,
  type EditorProps,
  type Edits,
  type Filters,
  type SettingField,
} from '~/components/settings_editor/settings_draft'
import { Alert, AlertDescription } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { consoleContextOf, withContext } from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { undoMs } from '~/lib/preferences'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

/** Where the editor posts its draft (task RS-83, part a contract). */
const SETTINGS_PATH = '/pengaturan'
/**
 * Konsol /pengaturan, the settings editor (RS-83 part a, admin-panel.md
 * §7 with the value states of §5, D-589): every registry entry the
 * person may view, grouped and searchable, at the level of the console
 * context (Nasional, a Wilayah or a Sekolah). Edits collect in the page
 * and nothing saves per field: the sticky bar sends them as one draft
 * and the Ringkasan perubahan opens. The server offers only what the
 * change flow would accept (`editable`, `reason`).
 */
export default function ConsoleSettings(pageProps: EditorProps) {
  const t = useT()
  const problemText = useProblemText()
  const { props } = usePage()
  const context = consoleContextOf(props as Record<string, unknown>)
  // Read again with fallbacks: a broken field is dropped, never drawn half.
  const { groups, fields, search, level, canSend } = useMemo(
    () => editorPropsOf(pageProps as unknown as Record<string, unknown>),
    [pageProps]
  )
  const searchField = search ? fields.find((field) => field.key === search) : undefined

  const [filters, setFilters] = useState<Filters>(() => ({
    ...EMPTY_FILTERS,
    // A field found from the palette shows even when this level does not allow it.
    showAll: searchField?.state === 'level_not_allowed',
  }))
  const [edits, setEdits] = useState<Edits>({})
  const [serverErrors, setServerErrors] = useState<{
    byKey: Record<string, string>
    general: string[]
  }>({ byKey: {}, general: [] })
  const [showProblems, setShowProblems] = useState(false)
  const [sending, setSending] = useState(false)
  const highlighted = useSearchHighlight(search)
  const desktop = useMediaQuery(SIDEBAR_QUERY, true)
  /** Open groups of the phone accordion: the group of `?cari=`, else the first. */
  const [openGroups, setOpenGroups] = useState<string[]>(() => {
    const first = searchField?.group ?? groups[0]?.key
    return first ? [first] : []
  })

  const changed = useMemo(() => changedKeys(fields, edits, level), [fields, edits, level])
  const problems = useMemo(() => problemsOf(fields, edits, level), [fields, edits, level])
  const problemCount = Object.keys(problems).length
  const dirty = useMemo(() => dirtyGroups(fields, edits, level), [fields, edits, level])
  const visible = useMemo(
    () => filterFields(fields, filters, edits, level),
    [fields, filters, edits, level]
  )
  const grouped = useMemo(() => groupFields(groups, visible), [groups, visible])
  useUnsavedEdits(changed.length > 0)

  /** A new filter opens every matching group on phones, so nothing found stays folded. */
  const changeFilters = (next: Filters) => {
    setFilters(next)
    if (hasFilters(next)) {
      setOpenGroups(
        groupFields(groups, filterFields(fields, next, edits, level)).map((group) => group.key)
      )
    }
  }

  const onEdit = useCallback((key: string, edit: Edit | undefined) => {
    setEdits((current) => {
      const next = { ...current }
      if (edit) next[key] = edit
      else delete next[key]
      return next
    })
    setServerErrors((current) => {
      if (!(key in current.byKey)) return current
      const byKey = { ...current.byKey }
      delete byKey[key]
      return { ...current, byKey }
    })
  }, [])

  const cancel = () => {
    const saved = edits
    setEdits({})
    setShowProblems(false)
    setServerErrors({ byKey: {}, general: [] })
    toast.success(t('settings_editor.bar.discarded'), {
      action: { label: t('settings_editor.bar.undo'), onClick: () => setEdits(saved) },
      duration: undoMs(),
    })
  }

  const review = () => {
    setShowProblems(true)
    if (problemCount > 0) {
      const first = fields.find((field) => field.key in problems)
      if (first) {
        // Clear filters that would hide the field to fix, and open its group on phones.
        if (!visible.some((field) => field.key === first.key)) setFilters(EMPTY_FILTERS)
        setOpenGroups((open) => (open.includes(first.group) ? open : [...open, first.group]))
        scrollToField(first.key)
      }
      return
    }
    if (!context) return
    const body = draftOf(context.param, fields, edits, level)
    if (body.items.length === 0) return
    const sentKeys = body.items.map((item) => item.key)
    setServerErrors({ byKey: {}, general: [] })
    router.post(SETTINGS_PATH, body as unknown as RequestPayload, {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(true),
      onFinish: () => setSending(false),
      onError: (errors) => setServerErrors(errorsByKey(errors as Record<string, string>, sentKeys)),
    })
  }

  const tooMany = changed.length > MAX_ITEMS

  const cards = (list: SettingField[]) => (
    <div className="space-y-3">
      {list.map((field) => (
        <SettingCard
          key={field.key}
          field={field}
          edit={edits[field.key]}
          level={level}
          problem={showProblems && problems[field.key] ? problemText(problems[field.key]) : null}
          serverError={serverErrors.byKey[field.key] ?? null}
          highlighted={highlighted === field.key}
          onEdit={onEdit}
        />
      ))}
    </div>
  )

  return (
    <div>
      <PageHeader
        title={t('settings_editor.title')}
        description={t('settings_editor.intro', {
          context: context?.name || t(`settings_editor.levels.${level}`),
        })}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={withContext('/pengaturan/riwayat', context?.param ?? null)}>
              <Icon name="activity" size={16} />
              {t('settings_editor.history')}
            </Link>
          </Button>
        }
      />

      {fields.length > 0 && !canSend && (
        <Alert variant="info" className="mb-4 max-w-2xl" data-testid="editor-read-only">
          <AlertDescription>{t('settings_editor.read_only_page')}</AlertDescription>
        </Alert>
      )}

      {serverErrors.general.length > 0 && (
        <Alert variant="destructive" className="mb-4 max-w-2xl" role="alert">
          <AlertDescription>
            <p>{t('settings_editor.send_error')}</p>
            <ul className="mt-1 list-disc ps-5">
              {serverErrors.general.map((message) => (
                <li key={message}>{message}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {fields.length === 0 ? (
        <EmptyState icon="settings" description={t('settings_editor.empty.none')} />
      ) : (
        <>
          <EditorToolbar
            filters={filters}
            onChange={changeFilters}
            groups={groups}
            count={visible.length}
          />
          {grouped.length === 0 ? (
            <EditorFilteredEmpty filters={filters} onChange={changeFilters} />
          ) : desktop ? (
            <div className={DESKTOP_COLUMNS}>
              <GroupNav groups={grouped} dirty={dirty} />
              <div className={cn(CARDS_COLUMN, 'space-y-8')}>
                <GroupSections groups={grouped} renderCards={cards} />
              </div>
            </div>
          ) : (
            <PhoneGroups
              groups={grouped}
              dirty={dirty}
              open={openGroups}
              onOpenChange={setOpenGroups}
              renderCards={cards}
            />
          )}
        </>
      )}

      {tooMany && (
        <p className="mt-4 text-sm font-medium text-destructive" role="alert">
          {t('settings_editor.bar.too_many', { max: MAX_ITEMS })}
        </p>
      )}

      <EditsBar
        count={changed.length}
        problems={showProblems ? problemCount : 0}
        sending={sending}
        disabled={!canSend || !context || tooMany}
        onCancel={cancel}
        onReview={review}
        // On a laptop the bar centres over the cards, not the window (RS-83 part b).
        className={desktop && fields.length > 0 ? DESKTOP_COLUMNS : undefined}
        columnClassName={desktop && fields.length > 0 ? cn(CARDS_COLUMN, 'col-start-2') : undefined}
      />
    </div>
  )
}
