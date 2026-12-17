import { useCallback, useMemo, useRef, useState } from 'react'
import { router } from '@inertiajs/react'
import type { RequestPayload } from '@inertiajs/core'
import { toast } from 'sonner'
import { RequestCard, type ChangeRequest } from '~/components/configuration/change_list'
import {
  SCHOOL_DRAFT_PATH,
  TERM_CHECK_PATH,
  TERM_PREVIEW_PATH,
  initialTermDraftOf,
  refusalMessagesOf,
  termCanReset,
  termDraftChanges,
  termEditable,
  termFlagged,
  termInForce,
  termItemOf,
  termSourceOf,
  type TermRow,
} from '~/components/configuration/term_draft'
import type { SettingTypeView } from '~/components/configuration/value_editor'
import { SchoolSettingsTabs } from '~/components/configuration/school_settings_tabs'
import { TermSourceChips, useTermLabel } from '~/components/configuration/term_parts'
import {
  PreviewNoteLine,
  TextDraftField,
  useTextDraft,
  useTextPreviewOpener,
} from '~/components/configuration/text_editor_parts'
import { PlaceholderChip, TextWithChips } from '~/components/configuration/text_parts'
import { Icon } from '~/components/icon'
import { ConfirmDialog } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Section } from '~/components/section'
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
import {
  MAX_SCHOOL_ITEMS,
  OTHER_GROUP,
  proposedValueOf,
  schoolChangedKeys,
  schoolDirtyGroups,
  schoolDraftOf,
  schoolDraftWithTerm,
  type SchoolTermItem,
  schoolEditorPropsOf,
  schoolFilterFields,
  schoolProblemsOf,
  type SchoolEdit,
  type SchoolEdits,
  type SchoolField,
} from '~/components/settings_editor/school_draft'
import { SchoolSettingCard } from '~/components/settings_editor/school_setting_card'
import {
  EMPTY_FILTERS,
  errorsByKey,
  groupFields,
  hasFilters,
  matchesQuery,
  type Filters,
  type JsonValue,
} from '~/components/settings_editor/settings_draft'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useMediaQuery } from '~/lib/media'
import { undoMs } from '~/lib/preferences'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

/** `SchoolRequestView` of app/configuration/changes.ts. */
type OpenRequest = ChangeRequest & {
  proposedByUserId: number | null
  canWithdraw: boolean
}

type Props = {
  /** The shared prop: the role the request runs as. */
  role: string | null
  userId: number
  /** `SchoolSettingView` rows with `group`, `label`, `help` and `defaultText` (read by `schoolFieldOf`). */
  settings: { [key: string]: JsonValue }[]
  /** The registry groups in order, only those with a listed setting (RS-77 part e). */
  groups?: { key: string; label: string }[]
  /** `?cari=<key>`: the field to scroll to and highlight. */
  search?: string | null
  open: OpenRequest[]
  /** Istilah (RS-75 part c, D-584): one row per registry term; absent before the backend sends it. */
  terms?: TermRow[]
  /** `previewTerms`: true only when a page of this member shows a term (the operator). */
  can?: { proposeTerms?: boolean; previewTerms?: boolean }
  /** The operator's term changes wait for the principal. */
  termsNeedPrincipal?: boolean
}

/** The id of the Istilah section (the group list jumps to it). */
const TERMS_ID = 'istilah'

/** Filters that only fit settings hide Istilah while they are set. */
const settingsOnlyFilter = (filters: Filters) =>
  filters.group !== null || filters.source !== 'all' || filters.onlyChanged

/**
 * Sekolah /pengaturan-sekolah, tab Pengaturan (RS-73 part e, RS-77 part
 * e, admin-panel.md §7 and §16, D-593): every setting the school can
 * hold, by registry group, with its value in force and where it comes
 * from, on the console's editor pattern: search, "Grup", "Sumber",
 * "Hanya yang diubah", groups on the left on a laptop and an accordion
 * on a phone. Edits collect in the page and nothing saves per field:
 * the sticky bar sends them as one draft (1 to 50 items) and the
 * Ringkasan opens, where the operator's important changes go to the
 * principal. A field the member cannot change says why (locked above,
 * principal only, an open request). The open requests sit on top with
 * "Tarik usulan" or "Batalkan jadwal"; Istilah follows the groups.
 */
export default function SchoolSettings(pageProps: Props) {
  const { role, open, terms, can, termsNeedPrincipal = false } = pageProps
  const t = useT()
  const termLabel = useTermLabel()
  const {
    groups: rawGroups,
    fields,
    search,
  } = useMemo(
    () => schoolEditorPropsOf(pageProps as unknown as Record<string, unknown>),
    [pageProps]
  )
  const groups = useMemo(
    () =>
      rawGroups.map((group) => ({
        key: group.key,
        label:
          group.key === OTHER_GROUP || !group.label
            ? t('settings_editor.school.other_group')
            : group.label,
      })),
    [rawGroups, t]
  )
  const searchField = search ? fields.find((field) => field.key === search) : undefined

  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS)
  const [edits, setEdits] = useState<SchoolEdits>({})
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

  const [editingTerm, setEditingTerm] = useState<TermRow | null>(null)
  const canProposeTerms = Boolean(can?.proposeTerms)
  const [withdrawing, setWithdrawing] = useState<OpenRequest | null>(null)
  const [processing, setProcessing] = useState(false)

  const changed = useMemo(() => schoolChangedKeys(fields, edits), [fields, edits])
  const problems = useMemo(() => schoolProblemsOf(fields, edits), [fields, edits])
  const problemCount = Object.keys(problems).length
  const dirty = useMemo(() => schoolDirtyGroups(fields, edits), [fields, edits])
  const visible = useMemo(
    () => schoolFilterFields(fields, filters, edits),
    [fields, filters, edits]
  )
  const grouped = useMemo(() => groupFields(groups, visible), [groups, visible])
  useUnsavedEdits(changed.length > 0)

  const visibleTerms = useMemo(() => {
    if (!terms) return null
    if (settingsOnlyFilter(filters)) return []
    return terms.filter((row) =>
      matchesQuery(
        { key: row.key, label: termLabel(row.key) ?? row.key, help: null },
        filters.query
      )
    )
  }, [terms, filters, termLabel])

  /** A new filter opens every matching group on phones, so nothing found stays folded. */
  const changeFilters = (next: Filters) => {
    setFilters(next)
    if (hasFilters(next)) {
      setOpenGroups(
        groupFields(groups, schoolFilterFields(fields, next, edits)).map((group) => group.key)
      )
    }
  }

  const onEdit = useCallback((key: string, edit: SchoolEdit | undefined) => {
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

  /** Shows every half-done setting at its card and goes to the first one. */
  const showProblemsAtFields = () => {
    setShowProblems(true)
    const first = fields.find((field) => field.key in problems)
    if (!first) return
    // Clear filters that would hide the field to fix, and open its group on phones.
    if (!visible.some((field) => field.key === first.key)) setFilters(EMPTY_FILTERS)
    setOpenGroups((current) =>
      current.includes(first.group) ? current : [...current, first.group]
    )
    scrollToField(first.key)
  }

  const review = () => {
    setShowProblems(true)
    if (problemCount > 0) {
      showProblemsAtFields()
      return
    }
    const body = schoolDraftOf(fields, edits)
    if (body.items.length === 0 || body.items.length > MAX_SCHOOL_ITEMS) return
    const sentKeys = body.items.map((item) => item.key)
    setServerErrors({ byKey: {}, general: [] })
    router.post(SCHOOL_DRAFT_PATH, body as unknown as RequestPayload, {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(true),
      onFinish: () => setSending(false),
      onError: (errors) => setServerErrors(errorsByKey(errors as Record<string, string>, sentKeys)),
    })
  }

  function withdraw(request: OpenRequest) {
    router.post(
      `/pengaturan-sekolah/usulan/${request.id}/tarik`,
      {},
      {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => {
          setProcessing(false)
          setWithdrawing(null)
        },
      }
    )
  }

  const scheduled = withdrawing?.status === 'scheduled'
  const tooMany = changed.length > MAX_SCHOOL_ITEMS
  const anyFilter = hasFilters(filters)
  const typeOf = (key: string) =>
    fields.find((field) => field.key === key)?.type as SettingTypeView | undefined
  const requests = open as unknown as {
    id: number
    items: { key: string; next: JsonValue | null; clears: boolean }[]
  }[]
  /** "Lihat usulan": the principal decides in Persetujuan; others find it on top of this page. */
  const requestHrefOf = (field: SchoolField) => {
    if (!field.open) return null
    if (role === 'principal' && field.open.status === 'pending_principal') return '/persetujuan'
    return open.some((request) => request.id === field.open?.requestId)
      ? `#usulan-${field.open.requestId}`
      : null
  }

  const cards = (list: SchoolField[]) => (
    <div className="space-y-3">
      {list.map((field) => (
        <SchoolSettingCard
          key={field.key}
          field={field}
          edit={edits[field.key]}
          role={role}
          problem={
            showProblems && problems[field.key]
              ? t(`settings_editor.errors.${problems[field.key]}`)
              : null
          }
          serverError={serverErrors.byKey[field.key] ?? null}
          highlighted={highlighted === field.key}
          proposed={proposedValueOf(requests, field)}
          requestHref={requestHrefOf(field)}
          onEdit={onEdit}
        />
      ))}
    </div>
  )

  const termsSection = visibleTerms && (anyFilter ? visibleTerms.length > 0 : true) && (
    <TermsSection
      terms={visibleTerms}
      canPropose={canProposeTerms}
      onEdit={(row) => setEditingTerm(row)}
    />
  )
  const nothingFound = anyFilter && grouped.length === 0 && !termsSection

  return (
    <>
      <PageHeader
        title={t('configuration.school_settings.title')}
        description={t('configuration.school_settings.intro')}
      />

      <SchoolSettingsTabs active="settings" />

      {open.length > 0 && (
        <section
          aria-labelledby="open-title"
          className="mb-8 max-w-3xl space-y-3"
          data-testid="open-requests"
        >
          <h2 id="open-title" className="text-lg font-bold">
            {t('configuration.school_settings.open_title')}{' '}
            <span className="font-normal text-muted-foreground tabular-nums">
              ({formatNumber(open.length)})
            </span>
          </h2>
          <ul className="space-y-3">
            {open.map((request) => (
              <li key={request.id} id={`usulan-${request.id}`} className="scroll-mt-28">
                <RequestCard
                  request={request}
                  typeOf={typeOf}
                  actions={
                    request.canWithdraw ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="destructive-outline"
                        onClick={() => setWithdrawing(request)}
                        data-testid={`withdraw-${request.id}`}
                      >
                        <Icon
                          name={request.status === 'scheduled' ? 'calendar' : 'undo'}
                          size={16}
                        />
                        {request.status === 'scheduled'
                          ? t('configuration.school_settings.cancel_schedule')
                          : t('configuration.school_settings.withdraw')}
                      </Button>
                    ) : undefined
                  }
                />
              </li>
            ))}
          </ul>
        </section>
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
        <div className="max-w-3xl space-y-8">
          <EmptyState icon="settings" description={t('configuration.school_settings.empty')} />
          {termsSection}
        </div>
      ) : (
        <>
          <EditorToolbar
            filters={filters}
            onChange={changeFilters}
            groups={groups}
            count={visible.length}
            showAllSwitch={false}
            sourceLabels={{ here: t('configuration.school_settings.own_value') }}
          />
          {nothingFound ? (
            <EditorFilteredEmpty filters={filters} onChange={changeFilters} />
          ) : desktop ? (
            <div className={DESKTOP_COLUMNS}>
              <GroupNav
                groups={grouped}
                dirty={dirty}
                extra={
                  termsSection && visibleTerms
                    ? [
                        {
                          id: TERMS_ID,
                          label: t('texts.school_terms.title'),
                          count: visibleTerms.length,
                        },
                      ]
                    : []
                }
              />
              <div className={cn(CARDS_COLUMN, 'space-y-8')}>
                <GroupSections groups={grouped} renderCards={cards} />
                {termsSection}
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {grouped.length > 0 && (
                <PhoneGroups
                  groups={grouped}
                  dirty={dirty}
                  open={openGroups}
                  onOpenChange={setOpenGroups}
                  renderCards={cards}
                />
              )}
              {termsSection}
            </div>
          )}
        </>
      )}

      {tooMany && (
        <p className="mt-4 text-sm font-medium text-destructive" role="alert">
          {t('settings_editor.bar.too_many', { max: MAX_SCHOOL_ITEMS })}
        </p>
      )}

      <EditsBar
        count={changed.length}
        problems={showProblems ? problemCount : 0}
        sending={sending}
        disabled={tooMany}
        onCancel={cancel}
        onReview={review}
        // On a laptop the bar centres over the cards, not the window.
        className={desktop && fields.length > 0 ? DESKTOP_COLUMNS : undefined}
        columnClassName={desktop && fields.length > 0 ? cn(CARDS_COLUMN, 'col-start-2') : undefined}
      />

      {editingTerm && (
        <TermEditor
          key={editingTerm.key}
          row={editingTerm}
          needsPrincipal={termsNeedPrincipal}
          canPreview={Boolean(can?.previewTerms)}
          settingCount={changed.length}
          draftWith={(term) => schoolDraftWithTerm(fields, edits, term)}
          onRefused={(errors, sentKeys) => setServerErrors(errorsByKey(errors, sentKeys))}
          onFixSettings={() => {
            setEditingTerm(null)
            showProblemsAtFields()
          }}
          onClose={() => setEditingTerm(null)}
        />
      )}

      <ConfirmDialog
        open={withdrawing !== null}
        onOpenChange={(next) => !next && setWithdrawing(null)}
        title={
          scheduled
            ? t('configuration.school_settings.cancel_schedule_title')
            : t('configuration.school_settings.withdraw_title')
        }
        description={
          scheduled
            ? t('configuration.school_settings.cancel_schedule_description')
            : t('configuration.school_settings.withdraw_description')
        }
        confirmLabel={
          scheduled
            ? t('configuration.school_settings.cancel_schedule')
            : t('configuration.school_settings.withdraw')
        }
        destructive
        processing={processing}
        onConfirm={() => withdrawing && withdraw(withdrawing)}
      />
    </>
  )
}

function Note({
  icon,
  warning = false,
  children,
}: {
  icon: 'lock' | 'warning' | 'user' | 'info' | 'calendar'
  warning?: boolean
  children: string
}) {
  return (
    <p className={warning ? 'flex items-start gap-1.5 text-warning' : 'flex items-start gap-1.5'}>
      <Icon name={icon} size={16} className="mt-0.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}

/* ----------------------------------------------------------------------
 * Istilah (RS-75 part c, D-584)
 * -------------------------------------------------------------------- */

/**
 * Every term the school may replace: the term in force, where it comes
 * from (school, Nasional, Profil Jenjang, default), a flag when the
 * school's own term waits for a look, and the open request that holds it.
 */
function TermsSection({
  terms,
  canPropose,
  onEdit,
}: {
  terms: TermRow[]
  canPropose: boolean
  onEdit: (row: TermRow) => void
}) {
  const t = useT()
  return (
    <div id={TERMS_ID} className="scroll-mt-28" data-testid="terms">
      <Section title={t('texts.school_terms.title')} description={t('texts.school_terms.intro')}>
        {terms.length === 0 ? (
          <EmptyState compact icon="book" description={t('texts.school_terms.empty')} />
        ) : (
          <ul className="divide-y">
            {terms.map((row) => (
              <TermRowItem
                key={row.key}
                row={row}
                editable={termEditable(row, canPropose)}
                onEdit={() => onEdit(row)}
              />
            ))}
          </ul>
        )}
      </Section>
    </div>
  )
}

function TermRowItem({
  row,
  editable,
  onEdit,
}: {
  row: TermRow
  editable: boolean
  onEdit: () => void
}) {
  const t = useT()
  const termLabel = useTermLabel()
  const name = termLabel(row.key) ?? row.key
  return (
    <li
      className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-start sm:justify-between"
      data-testid={`term-${row.key}`}
    >
      <div className="min-w-0 flex-1 space-y-2">
        <p className="font-semibold break-words">{name}</p>
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="sr-only">{t('texts.school_terms.current')}: </span>
          <span
            className="max-w-full rounded-md border bg-muted px-2 py-1 font-semibold break-words whitespace-pre-line"
            data-testid={`term-current-${row.key}`}
          >
            {termInForce(row)}
          </span>
          <TermSourceChips row={row} />
        </p>
        {(termFlagged(row) || row.pendingRequestId !== null) && (
          <div className="space-y-1 text-sm text-muted-foreground">
            {termFlagged(row) && (
              <Note icon="warning" warning={row.status === 'default_changed'}>
                {t(`texts.school_terms.flagged.${row.status}`)}
              </Note>
            )}
            {row.pendingRequestId !== null && (
              <Note icon="calendar">{t('texts.school_terms.pending_note')}</Note>
            )}
          </div>
        )}
      </div>
      {editable && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          onClick={onEdit}
          aria-label={t('texts.school_terms.change_label', { name })}
          data-testid={`edit-term-${row.key}`}
        >
          <Icon name="edit" size={16} />
          {t('configuration.school_settings.change')}
        </Button>
      )}
    </li>
  )
}

/**
 * One term in a dialog (a bottom sheet on phones): the default and the
 * Nasional term read-only, the draft with the EYD V checks on blur,
 * "Lihat di layar asli" (the draft on this member's app pages for 15
 * minutes), "Kembalikan ke bawaan" and "Lanjut ke ringkasan". Nothing
 * is saved before the Ringkasan perubahan; the operator's change then
 * waits for the principal.
 */
function TermEditor({
  row,
  needsPrincipal,
  canPreview,
  settingCount,
  draftWith,
  onRefused,
  onFixSettings,
  onClose,
}: {
  row: TermRow
  needsPrincipal: boolean
  /** "Lihat di layar asli" only for a member whose pages show the term. */
  canPreview: boolean
  /** Unsaved setting edits on the page; they go to the Ringkasan with the term. */
  settingCount: number
  /** The page's draft with this term last (`schoolDraftWithTerm`): setting edits travel along. */
  draftWith: (term: SchoolTermItem) => ReturnType<typeof schoolDraftWithTerm>
  /** A refused draft: the page puts each setting's message on its card. */
  onRefused: (errors: Record<string, string>, sentKeys: string[]) => void
  /** Closes the dialog and shows the half-done settings at their cards (as "Tinjau perubahan"). */
  onFixSettings: () => void
  onClose: () => void
}) {
  const t = useT()
  const termLabel = useTermLabel()
  const name = termLabel(row.key) ?? row.key
  const state = useTextDraft({
    textKey: row.key,
    initial: initialTermDraftOf(row),
    placeholders: row.placeholders,
    checkPlaceholders: true,
    checkPath: TERM_CHECK_PATH,
    readOnly: false,
    emptyMessage: t('texts.school_terms.editor.empty'),
  })
  const preview = useTextPreviewOpener(TERM_PREVIEW_PATH)
  const [sending, setSending] = useState<'save' | 'reset' | null>(null)
  /** Half-done setting edits that stopped the last send (0: none). */
  const [blockedBy, setBlockedBy] = useState(0)
  const blockedRef = useRef<HTMLDivElement>(null)
  const changes = termDraftChanges(row, state.draft)
  const source = termSourceOf(row)

  // The draft route replaces the open draft, so the setting edits
  // collected on the page go in the same draft as the term.
  const propose = (value: string | null) => {
    const body = draftWith(termItemOf(row.key, value).items[0])
    // The page's own check before "Tinjau perubahan": a half-done setting
    // edit is not sent. The dialog keeps the term and says what to fix.
    const problemCount = Object.keys(body.problems).length
    setBlockedBy(problemCount)
    if (problemCount > 0) {
      requestAnimationFrame(() => blockedRef.current?.scrollIntoView({ block: 'nearest' }))
      return
    }
    if (body.tooMany) {
      state.setServerError(t('settings_editor.bar.too_many', { max: MAX_SCHOOL_ITEMS }))
      return
    }
    const sentKeys = body.items.map((item) => item.key)
    router.post(SCHOOL_DRAFT_PATH, { items: body.items } as unknown as RequestPayload, {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(value === null ? 'reset' : 'save'),
      onFinish: () => setSending(null),
      onError: (errors) => {
        onRefused(errors as Record<string, string>, sentKeys)
        const messages = refusalMessagesOf(errors)
        state.setServerError(
          messages.length > 0 ? messages.join(' ') : t('configuration.refused.invalid_value')
        )
      },
    })
  }

  const save = async () => {
    state.setServerError(null)
    if (state.localProblems.length > 0 || !changes) return
    const found = await state.check()
    // Without an answer the server still checks when the draft is sent.
    if (found && found.length > 0) return
    propose(state.draft)
  }

  return (
    <ResponsiveDialog
      open
      onOpenChange={(next) => !next && onClose()}
      title={t('texts.school_terms.editor.title', { name })}
      description={t('texts.school_terms.editor.intro')}
      footer={
        <>
          <Button type="button" variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          {termCanReset(row) && (
            <Button
              type="button"
              variant="outline"
              disabled={sending !== null}
              loading={sending === 'reset'}
              onClick={() => {
                state.setServerError(null)
                propose(null)
              }}
              data-testid="reset-term"
            >
              <Icon name="undo" size={16} />
              {t('texts.school_terms.editor.reset')}
            </Button>
          )}
          <Button
            type="submit"
            form="term-form"
            disabled={sending !== null || !changes || state.localProblems.length > 0}
            loading={sending === 'save'}
            data-testid="review-term"
          >
            {t('configuration.school_settings.review')}
          </Button>
        </>
      }
    >
      <form
        id="term-form"
        className="max-h-[60vh] space-y-5 overflow-y-auto px-4 pb-2 sm:px-0"
        onSubmit={(event) => {
          event.preventDefault()
          void save()
        }}
      >
        {termFlagged(row) && row.status && (
          <Alert variant={row.status === 'default_changed' ? 'warning' : 'info'}>
            <AlertTitle>{t(`texts.status.${row.status}`)}</AlertTitle>
            <AlertDescription>
              <p>{t(`texts.school_terms.flagged.${row.status}`)}</p>
            </AlertDescription>
          </Alert>
        )}

        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div className="space-y-1">
            <dt className="font-semibold">{t('texts.school_terms.editor.default_label')}</dt>
            <dd
              className="rounded-lg border bg-muted px-3 py-2 break-words text-muted-foreground"
              data-testid="default-text"
            >
              <TextWithChips text={row.defaultText} />
            </dd>
          </div>
          {row.nationalText !== null && (
            <div className="space-y-1">
              <dt className="font-semibold">{t('texts.school_terms.editor.national_label')}</dt>
              <dd
                className="rounded-lg border bg-muted px-3 py-2 break-words text-muted-foreground"
                data-testid="national-text"
              >
                <TextWithChips text={row.nationalText} />
              </dd>
            </div>
          )}
        </dl>
        {source !== 'school' && (
          <p className="text-xs text-muted-foreground">
            {t('texts.school_terms.editor.in_force', {
              source: t(`texts.school_terms.source.${source}`),
            })}
          </p>
        )}

        {row.placeholders.length > 0 && (
          <div className="space-y-1.5">
            <h3 className="text-sm font-semibold">{t('texts.editor.placeholders_label')}</h3>
            <p className="flex flex-wrap gap-1" data-testid="placeholder-chips">
              {row.placeholders.map((placeholder) => (
                <PlaceholderChip
                  key={placeholder}
                  name={placeholder}
                  state={state.gaps.missing.includes(placeholder) ? 'missing' : 'present'}
                />
              ))}
            </p>
            <p className="text-xs text-muted-foreground">{t('texts.editor.placeholders_hint')}</p>
          </div>
        )}

        <TextDraftField
          state={state}
          label={t('texts.school_terms.editor.draft_label')}
          hint={t('texts.school_terms.editor.draft_hint')}
          unchanged={!changes}
        />

        {canPreview && (
          <div className="space-y-1.5">
            <Button
              type="button"
              variant="outline"
              loading={preview.previewing}
              onClick={() => void preview.open(row.key, state)}
              data-testid="open-preview"
            >
              <Icon name="external" size={18} />
              {t('texts.editor.preview_open')}
            </Button>
            <p className="text-xs text-muted-foreground">
              {t('texts.school_terms.editor.preview_hint')}
            </p>
            <PreviewNoteLine note={preview.note} />
          </div>
        )}

        {blockedBy > 0 && (
          <div ref={blockedRef}>
            <Alert variant="destructive" role="alert" data-testid="term-settings-problems">
              <AlertDescription className="space-y-3">
                <p>
                  {t('settings_editor.school.term_settings_problems', {
                    count: formatNumber(blockedBy),
                  })}
                </p>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onFixSettings}
                  data-testid="fix-settings"
                >
                  {t('settings_editor.school.term_fix_settings')}
                </Button>
              </AlertDescription>
            </Alert>
          </div>
        )}

        {settingCount > 0 && (
          <Note icon="info">
            {t('settings_editor.school.term_with_settings', {
              count: formatNumber(settingCount),
            })}
          </Note>
        )}
        {needsPrincipal && (
          <Note icon="info">{t('texts.school_terms.editor.needs_principal')}</Note>
        )}
        {termCanReset(row) && (
          <p className="text-xs text-muted-foreground">
            {t('texts.school_terms.editor.reset_hint')}
          </p>
        )}
      </form>
    </ResponsiveDialog>
  )
}
