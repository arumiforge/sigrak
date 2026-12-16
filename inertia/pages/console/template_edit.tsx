import { useState, type ReactNode } from 'react'
import { Link, router } from '@inertiajs/react'
import { AnimatePresence, motion } from 'motion/react'
import { useFormatWhen } from '~/components/configuration/change_list'
import {
  TEMPLATES_PATH,
  templatesHref,
  canReset,
  draftChanges,
  isDocument,
  isEmailBody,
  isSignatureBody,
  ITEM_MAX,
  localPreviewOf,
  proposalOf,
  templateHref,
  withItemAdded,
  withItemRemoved,
  type EmailBody,
  type PreviewRecord,
  type SignatureBody,
  type TemplateBody,
  type TemplateDetail,
  type TemplateProblem,
  type TemplateTarget,
} from '~/components/configuration/template_draft'
import {
  BodyTextField,
  CheckLine,
  FieldPicker,
  PreviewNoteLine,
  useFieldInserter,
  useTemplateDraft,
  useTemplatePreview,
  type TemplateDraftState,
} from '~/components/configuration/template_editor_parts'
import {
  ChannelChip,
  MessagePreview,
  SegmentsView,
  TemplateSourceChips,
} from '~/components/configuration/template_parts'
import {
  SamplePagePreview,
  useDocumentPartPreview,
} from '~/components/configuration/sample_page_preview'
import { Icon } from '~/components/icon'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Alert, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Button } from '~/components/ui/button'
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '~/components/ui/resizable'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { SIDEBAR_QUERY, useIsDesktop, useMediaQuery } from '~/lib/media'
import { variants } from '~/lib/motion'
import { useUnsavedEdits } from '~/lib/unsaved_edits'
import { cn } from '~/lib/utils'

type Props = {
  template: TemplateDetail
  target: TemplateTarget
  /** Real records the staff member may view, at most 20; empty when none. */
  previewRecords: PreviewRecord[]
  historyHref: string
  can: { manage: boolean }
  /** The context is a Wilayah or Sekolah, but this editor edits Nasional's version (RS-77). */
  nationalOnly?: boolean
  /**
   * The context is a Sekolah: templates have no school level, so this
   * editor edits the level whose version applies there (RS-83 part b, D-590).
   */
  schoolNote?: { levelName: string } | null
}

/**
 * Konsol /templat/:key (RS-76 parts a and b, admin-panel.md §14, D-585,
 * D-586): one message template for Nasional or a Wilayah (`?konteks=`),
 * or one part of the print frame (Nasional only): the footer line or the
 * signature captions, previewed as the server's sample page. On a laptop
 * two resizable panes: left the template with "Sisipkan isian", the
 * checks on blur and save and the counter per text; right the live
 * preview, with a real record picked in "Pratinjau untuk" or the fields
 * as chips. Below: Jadwalkan, "Kembalikan ke bawaan" and "Lanjut ke
 * ringkasan", which opens the Ringkasan perubahan like every change. On
 * a phone the template opens read-only with its preview and the
 * Riwayat versi link. A template sent to a person rather than on behalf
 * of a school (`template.regional` false) is Nasional only: no Wilayah context,
 * and a short note says so.
 */
export default function ConsoleTemplateEdit({
  template,
  target,
  previewRecords,
  historyHref,
  can,
  nationalOnly = false,
  schoolNote = null,
}: Props) {
  const t = useT()
  const desktop = useIsDesktop()
  const editable = can.manage && desktop
  const name = t(template.nameKey)
  const document = isDocument(template)

  return (
    <>
      <PageHeader
        title={name}
        eyebrow={
          document
            ? t('templates.documents.eyebrow')
            : t(`templates.editor.eyebrow_${template.channel}`)
        }
        eyebrowIcon={document ? 'printer' : template.channel === 'email' ? 'mail' : 'phone'}
        description={t(template.descriptionKey)}
        back={{
          href: document ? templatesHref({ kind: 'document' }) : TEMPLATES_PATH,
          label: t('templates.editor.back'),
        }}
      >
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {template.channel && <ChannelChip channel={template.channel} />}
          <TargetChip target={target} />
          <TemplateSourceChips
            source={template.source}
            status={template.status}
            sourceRegionName={template.sourceRegionName}
          />
          {template.version !== null && (
            <StatusChip tone="neutral">
              {t('templates.editor.version', { version: formatNumber(template.version) })}
            </StatusChip>
          )}
        </div>
        {schoolNote?.levelName ? (
          <p
            className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground"
            data-testid="context-school-note"
          >
            <Icon name="school" size={16} className="mt-0.5 shrink-0" />
            {t('templates.target.context_school_note', { level: schoolNote.levelName })}
          </p>
        ) : (
          nationalOnly && (
            <p
              className="mt-3 flex items-start gap-1.5 text-sm text-muted-foreground"
              data-testid="context-national-note"
            >
              <Icon name="globe" size={16} className="mt-0.5 shrink-0" />
              {t('templates.target.context_national_note')}
            </p>
          )
        )}
      </PageHeader>

      <div className="mb-4 space-y-3">
        {document ? (
          <DocumentNote />
        ) : template.regional ? (
          <TargetNote target={target} templateKey={template.key} />
        ) : (
          <NationalOnlyNote />
        )}
        {template.status === 'default_changed' && (
          <Alert variant="warning">
            <AlertTitle>{t('templates.status.default_changed')}</AlertTitle>
            <AlertDescription>
              <p>{t('templates.status_help.default_changed')}</p>
              {editable && <p className="mt-1">{t('templates.editor.flagged_default_changed')}</p>}
            </AlertDescription>
          </Alert>
        )}
        {!desktop && (
          <Alert variant="info" icon="device" data-testid="phone-note">
            <AlertTitle>{t('templates.editor.phone_note')}</AlertTitle>
            <AlertDescription>{t('templates.editor.phone_note_detail')}</AlertDescription>
          </Alert>
        )}
        {desktop && !can.manage && (
          <Alert variant="info">
            <AlertDescription>{t('templates.editor.read_only')}</AlertDescription>
          </Alert>
        )}
      </div>

      {editable ? (
        <TemplateEditor
          key={`${template.key}:${target.level}:${target.regionId ?? ''}`}
          template={template}
          target={target}
          previewRecords={previewRecords}
          historyHref={historyHref}
        />
      ) : (
        <TemplateReadOnly
          template={template}
          previewRecords={previewRecords}
          historyHref={historyHref}
        />
      )}
    </>
  )
}

function TargetChip({ target }: { target: TemplateTarget }) {
  const t = useT()
  return (
    <StatusChip tone="info" icon={target.level === 'global' ? 'globe' : 'region'}>
      <span className="sr-only">{t('templates.target.label')}: </span>
      {target.level === 'global'
        ? t('templates.target.global')
        : target.regionName
          ? t('templates.target.region', { name: target.regionName })
          : t('templates.target.region_unnamed')}
    </StatusChip>
  )
}

/** A Nasional-only template: why it has no Wilayah version (D-585). */
function NationalOnlyNote() {
  const t = useT()
  return (
    <p
      className="flex items-start gap-1.5 text-sm text-muted-foreground"
      data-testid="national-only-note"
    >
      <Icon name="globe" size={16} className="mt-0.5 shrink-0" />
      {t('templates.target.national_only_note')}
    </p>
  )
}

/** A print frame part: Nasional only; letterhead and signers belong to each school (D-586). */
function DocumentNote() {
  const t = useT()
  return (
    <p
      className="flex items-start gap-1.5 text-sm text-muted-foreground"
      data-testid="document-note"
    >
      <Icon name="globe" size={16} className="mt-0.5 shrink-0" />
      {t('templates.documents.national_note')}
    </p>
  )
}

/** A Wilayah template: who gets it, and the way to the Nasional one. */
function TargetNote({ target, templateKey }: { target: TemplateTarget; templateKey: string }) {
  const t = useT()
  if (target.level === 'global') return null
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
      <span>{t('templates.target.region_note')}</span>
      <Link
        href={templateHref(templateKey)}
        className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline md:min-h-0"
      >
        <Icon name="globe" size={16} />
        {t('templates.target.national_link')}
      </Link>
    </p>
  )
}

function HistoryLink({ href }: { href: string }) {
  const t = useT()
  return (
    <Link
      href={href}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary underline-offset-4 hover:underline"
      data-testid="template-history"
    >
      <Icon name="activity" size={16} />
      {t('templates.editor.history')}
    </Link>
  )
}

/* ----------------------------------------------------------------------
 * Preview pane
 * -------------------------------------------------------------------- */

/**
 * The right pane: the live message preview with "Pratinjau untuk", or
 * the sample page of a print frame part. `onRefused` takes problems a
 * refused preview found into the editor.
 */
function PreviewSide({
  template,
  body,
  previewRecords,
  blocked,
  onRefused,
}: {
  template: TemplateDetail
  body: TemplateBody
  previewRecords: PreviewRecord[]
  blocked: boolean
  onRefused?: (problems: TemplateProblem[], body: string) => void
}) {
  if (isDocument(template)) {
    return (
      <DocumentPreviewPane
        templateKey={template.key}
        body={body}
        blocked={blocked}
        onRefused={onRefused}
      />
    )
  }
  return (
    <MessagePreviewSide
      template={template}
      body={body}
      previewRecords={previewRecords}
      blocked={blocked}
      onRefused={onRefused}
    />
  )
}

function MessagePreviewSide({
  template,
  body,
  previewRecords,
  blocked,
  onRefused,
}: {
  template: TemplateDetail
  body: TemplateBody
  previewRecords: PreviewRecord[]
  blocked: boolean
  onRefused?: (problems: TemplateProblem[], body: string) => void
}) {
  const [recordId, setRecordId] = useState('')
  const { preview, note } = useTemplatePreview({
    templateKey: template.key,
    body,
    fields: template.fields,
    recordId,
    blocked,
    onRefused,
  })
  return (
    <PreviewPane
      template={template}
      body={body}
      previewRecords={previewRecords}
      recordId={recordId}
      onRecord={setRecordId}
      preview={preview}
      note={note}
    />
  )
}

/** The sample page with the draft part, compiled on the server (D-586). */
function DocumentPreviewPane({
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
  const t = useT()
  const { page, retry } = useDocumentPartPreview({ templateKey, body, blocked, onRefused })
  return (
    <section aria-labelledby="preview-title" className="space-y-3" data-testid="document-preview">
      <div className="space-y-1">
        <h2 id="preview-title" className="text-base font-bold">
          {t('templates.documents.preview.title')}
        </h2>
        <p className="text-xs text-muted-foreground">{t('templates.documents.preview.hint')}</p>
      </div>
      <SamplePagePreview page={page} onRetry={retry} />
    </section>
  )
}

function PreviewPane({
  template,
  body,
  previewRecords,
  recordId,
  onRecord,
  preview,
  note,
}: {
  template: TemplateDetail
  body: TemplateBody
  previewRecords: PreviewRecord[]
  recordId: string
  onRecord: (id: string) => void
  preview: ReturnType<typeof localPreviewOf>
  note: ReturnType<typeof useTemplatePreview>['note']
}) {
  const t = useT()
  const email = isEmailBody(body)
  return (
    <section aria-labelledby="preview-title" className="space-y-4">
      <h2 id="preview-title" className="text-base font-bold">
        {t('templates.preview.title')}
      </h2>
      {previewRecords.length > 0 ? (
        <div className="space-y-1.5">
          <FormField
            label={t('templates.preview.for_label')}
            hint={t('templates.preview.for_hint')}
          >
            {(field) => (
              <select
                {...field}
                value={recordId}
                onChange={(event) => onRecord(event.target.value)}
                className={controlClass}
                data-testid="preview-record"
              >
                <option value="">{t('templates.preview.for_none')}</option>
                {previewRecords.map((record) => (
                  <option key={record.id} value={String(record.id)}>
                    {record.label}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <PreviewNoteLine note={note} />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t('templates.preview.no_records')}</p>
      )}
      <MessagePreview
        channel={template.channel ?? 'email'}
        preview={preview}
        hasAction={email && body.actionLabel !== null}
        paragraphs={email ? body.paragraphs.length : 0}
        footnotes={email ? body.footnotes.length : 0}
      />
    </section>
  )
}

/* ----------------------------------------------------------------------
 * Read-only (phone, or no `message_templates.manage`)
 * -------------------------------------------------------------------- */

function TemplateReadOnly({
  template,
  previewRecords,
  historyHref,
}: {
  template: TemplateDetail
  previewRecords: PreviewRecord[]
  historyHref: string
}) {
  return (
    <div className="max-w-2xl space-y-5">
      {isDocument(template) && <DocumentTexts template={template} body={template.currentBody} />}
      <PreviewSide
        template={template}
        body={template.currentBody}
        previewRecords={previewRecords}
        blocked={false}
      />
      <StartsAtLine startsAt={template.startsAt} />
      <HistoryLink href={historyHref} />
    </div>
  )
}

function StartsAtLine({ startsAt }: { startsAt: string | null }) {
  const t = useT()
  const when = useFormatWhen()
  if (!startsAt) return null
  return (
    <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
      <Icon name="calendar" size={16} className="shrink-0" />
      {t('templates.editor.starts_at', { when: when(startsAt) })}
    </p>
  )
}

/* ----------------------------------------------------------------------
 * Editor
 * -------------------------------------------------------------------- */

function TemplateEditor({
  template,
  target,
  previewRecords,
  historyHref,
}: {
  template: TemplateDetail
  target: TemplateTarget
  previewRecords: PreviewRecord[]
  historyHref: string
}) {
  const t = useT()
  const wide = useMediaQuery(SIDEBAR_QUERY, true)
  const state = useTemplateDraft({
    templateKey: template.key,
    initial: template.currentBody,
    fields: template.fields,
  })
  const inserter = useFieldInserter(state)
  const [startsAt, setStartsAt] = useState('')
  const [sending, setSending] = useState<'save' | 'reset' | null>(null)
  const changes = draftChanges(template, target, state.draft)
  useUnsavedEdits(Boolean(changes))
  const resettable = canReset(template, target)

  const propose = (body: TemplateBody | null) => {
    router.post(TEMPLATES_PATH, proposalOf(template.key, target, body, startsAt), {
      preserveScroll: true,
      preserveState: true,
      onStart: () => setSending(body === null ? 'reset' : 'save'),
      onFinish: () => setSending(null),
      onError: (errors) => state.setServerErrors(errors as Record<string, string>),
    })
  }

  const save = async () => {
    state.setServerErrors({})
    if (state.local.length > 0 || !changes) return
    const found = await state.check()
    // Without an answer the server still checks on save.
    if (found && found.length > 0) return
    propose(state.draft)
  }

  const editorPane = (
    <EditorFields template={template} state={state} inserter={inserter} unchanged={!changes} />
  )
  const previewPane = (
    <PreviewSide
      template={template}
      body={state.draft}
      previewRecords={previewRecords}
      blocked={state.local.length > 0}
      onRefused={state.adopt}
    />
  )

  return (
    <div className="space-y-4">
      {wide ? (
        <ResizablePanelGroup
          defaultSizes={[56, 44]}
          minSizes={[38, 30]}
          className="h-[calc(100dvh-8rem)] min-h-[36rem] rounded-xl border bg-card shadow-xs"
        >
          <ResizablePanel className="p-5" data-testid="editor-pane">
            {editorPane}
          </ResizablePanel>
          <ResizableHandle />
          <ResizablePanel className="bg-muted/40 p-5" data-testid="preview-pane">
            {previewPane}
          </ResizablePanel>
        </ResizablePanelGroup>
      ) : (
        <div className="space-y-4">
          <div className="rounded-xl border bg-card p-4 shadow-xs sm:p-5">{editorPane}</div>
          <div className="rounded-xl border bg-muted/40 p-4 sm:p-5">{previewPane}</div>
        </div>
      )}

      <div className="space-y-4 rounded-xl border bg-card p-4 shadow-xs sm:p-5">
        {state.generalProblems.length > 0 && (
          <div
            className="rounded-lg border border-destructive/30 bg-destructive-soft px-3 py-2"
            role="alert"
            data-testid="template-problems"
          >
            <p className="text-sm font-semibold text-destructive">
              {t('templates.editor.problems_title')}
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-foreground">
              {state.generalProblems.map((message, index) => (
                <li key={`${index}-${message}`}>{message}</li>
              ))}
            </ul>
          </div>
        )}
        {state.problemCount > state.generalProblems.length && (
          <p className="text-sm font-medium text-destructive" data-testid="problem-count">
            {t('templates.editor.problems_count', { count: formatNumber(state.problemCount) })}
          </p>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <FormField
            label={t('templates.editor.schedule_label')}
            hint={t('templates.editor.schedule_hint')}
            error={state.serverErrors.starts_at}
            className="min-w-60"
          >
            {(field) => (
              <input
                {...field}
                type="datetime-local"
                name="starts_at"
                value={startsAt}
                onChange={(event) => setStartsAt(event.target.value)}
                onFocus={(event) => setScheduleBounds(event.currentTarget)}
                className={cn(controlClass, 'max-w-64')}
                data-testid="template-starts-at"
              />
            )}
          </FormField>
          <div className="flex flex-wrap gap-2">
            {resettable && (
              <Button
                type="button"
                variant="outline"
                disabled={sending !== null}
                loading={sending === 'reset'}
                onClick={() => {
                  state.setServerErrors({})
                  propose(null)
                }}
                data-testid="reset-template"
              >
                <Icon name="undo" size={18} />
                {t('templates.editor.reset')}
              </Button>
            )}
            <Button
              type="button"
              disabled={sending !== null || !changes || state.local.length > 0}
              loading={sending === 'save'}
              onClick={() => void save()}
              data-testid="save-template"
            >
              {t('templates.editor.save')}
            </Button>
          </div>
        </div>
        {resettable && (
          <p className="text-xs text-muted-foreground">
            {t(
              target.level === 'global'
                ? 'templates.editor.reset_hint'
                : 'templates.editor.reset_hint_region'
            )}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
          <StartsAtLine startsAt={template.startsAt} />
          <HistoryLink href={historyHref} />
        </div>
      </div>
    </div>
  )
}

function EditorFields({
  template,
  state,
  inserter,
  unchanged,
}: {
  template: TemplateDetail
  state: TemplateDraftState
  inserter: ReturnType<typeof useFieldInserter>
  unchanged: boolean
}) {
  const t = useT()
  const { draft } = state
  const field = (
    path: string,
    label: string,
    value: string,
    extra?: {
      multiline?: boolean
      hint?: string
      action?: ReactNode
    }
  ) => (
    <BodyTextField
      path={path}
      label={label}
      hint={extra?.hint}
      value={value}
      multiline={extra?.multiline}
      action={extra?.action}
      problems={state.problemsAt(path)}
      onChange={(next) => state.setText(path, next)}
      onBlur={state.onBlur}
      onFocus={inserter.onFocus(path)}
      controlRef={inserter.register(path)}
    />
  )

  return (
    <section aria-labelledby="draft-title" className="space-y-5">
      <div className="space-y-1">
        <h2 id="draft-title" className="text-base font-bold">
          {t('templates.editor.draft_title')}
        </h2>
        <p className="text-xs text-muted-foreground">{t('templates.editor.draft_hint')}</p>
        <CheckLine state={state.checkState} hasProblems={state.shownProblems.length > 0} />
        {unchanged && state.local.length === 0 && (
          <p className="text-xs text-muted-foreground">{t('templates.editor.no_change')}</p>
        )}
      </div>

      <div className="sticky -top-5 z-10 -mx-1 rounded-lg bg-card/90 px-1 py-2 backdrop-blur supports-[backdrop-filter]:bg-card/75">
        <FieldPicker
          fields={template.fields}
          onInsert={inserter.insert}
          hint={isDocument(template) ? t('templates.documents.fields_hint') : undefined}
        />
      </div>

      {isEmailBody(draft) ? (
        <EmailFields body={draft} state={state} field={field} />
      ) : isSignatureBody(draft) ? (
        <SignatureFields body={draft} field={field} />
      ) : isDocument(template) ? (
        field('text', t('templates.documents.footer_text'), draft.text, {
          hint: t('templates.documents.footer_hint'),
        })
      ) : (
        field('text', t('templates.editor.whatsapp_text'), draft.text, { multiline: true })
      )}

      <DefaultBody template={template} />
    </section>
  )
}

type FieldRenderer = (
  path: string,
  label: string,
  value: string,
  extra?: { multiline?: boolean; hint?: string; action?: ReactNode }
) => ReactNode

function EmailFields({
  body,
  state,
  field,
}: {
  body: EmailBody
  state: TemplateDraftState
  field: FieldRenderer
}) {
  const t = useT()
  const list = (part: 'paragraphs' | 'footnotes') => {
    const single = part === 'paragraphs' ? 'paragraph' : 'footnote'
    return (
      <fieldset className="space-y-3">
        <legend className="mb-2 text-sm font-semibold text-muted-foreground">
          {t(`templates.editor.${part}`)}
        </legend>
        <AnimatePresence initial={false}>
          {body[part].map((value, index) => (
            <motion.div
              key={`${part}-${index}`}
              layout="position"
              variants={variants.fadeUp}
              initial="hidden"
              animate="visible"
              exit="exit"
            >
              {field(
                `${part}.${index}`,
                t(`templates.editor.${single}`, { number: formatNumber(index + 1) }),
                value,
                {
                  multiline: true,
                  action:
                    part === 'paragraphs' && body.paragraphs.length <= 1 ? undefined : (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={t(`templates.editor.remove_${single}`, {
                          number: formatNumber(index + 1),
                        })}
                        onClick={() => state.setDraft(withItemRemoved(body, part, index))}
                        data-testid={`remove-${part}-${index}`}
                      >
                        <Icon name="delete" size={16} />
                      </Button>
                    ),
                }
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={body[part].length >= ITEM_MAX[part]}
          onClick={() => state.setDraft(withItemAdded(body, part))}
          data-testid={`add-${part}`}
        >
          <Icon name="add" size={16} />
          {t(`templates.editor.add_${single}`)}
        </Button>
      </fieldset>
    )
  }

  return (
    <div className="space-y-5">
      {field('subject', t('templates.editor.subject'), body.subject)}
      {field('heading', t('templates.editor.heading'), body.heading)}
      {list('paragraphs')}
      {body.actionLabel !== null &&
        field('actionLabel', t('templates.editor.action_label'), body.actionLabel, {
          hint: t('templates.editor.action_hint'),
        })}
      {list('footnotes')}
    </div>
  )
}

/** The signature captions: the place and date line, and the "Mengetahui," caption. */
function SignatureFields({ body, field }: { body: SignatureBody; field: FieldRenderer }) {
  const t = useT()
  return (
    <div className="space-y-5">
      {field('placeDate', t('templates.documents.place_date'), body.placeDate, {
        hint: t('templates.documents.place_date_hint'),
      })}
      {field('acknowledgement', t('templates.documents.acknowledgement'), body.acknowledgement, {
        hint: t('templates.documents.acknowledgement_hint'),
      })}
    </div>
  )
}

/** The texts of a print frame part, fields as chips (read-only and the code default). */
function DocumentTexts({ template, body }: { template: TemplateDetail; body: TemplateBody }) {
  const t = useT()
  const preview = localPreviewOf(body, template.fields)
  const label = (path: string) =>
    path === 'placeDate'
      ? t('templates.documents.place_date')
      : path === 'acknowledgement'
        ? t('templates.documents.acknowledgement')
        : t('templates.documents.footer_text')
  return (
    <dl
      className="space-y-3 rounded-xl border bg-card p-4 text-sm shadow-xs"
      data-testid="document-texts"
    >
      {Object.entries(preview).map(([path, segments]) => (
        <div key={path} className="space-y-1">
          <dt className="text-xs font-semibold text-muted-foreground">{label(path)}</dt>
          <dd>
            <SegmentsView segments={segments} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** The code default, folded away; opened to compare. */
function DefaultBody({ template }: { template: TemplateDetail }) {
  const t = useT()
  const [open, setOpen] = useState(false)
  const body = template.defaultBody
  const email = isEmailBody(body)
  const document = isDocument(template)
  return (
    <div className="space-y-3 border-t pt-4">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        aria-expanded={open}
        aria-controls="default-body"
        onClick={() => setOpen((value) => !value)}
        data-testid="toggle-default"
      >
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={16} />
        {t(open ? 'templates.editor.default_hide' : 'templates.editor.default_show')}
      </Button>
      {open && (
        <div id="default-body" className="space-y-2" data-testid="default-body">
          <h3 className="text-sm font-semibold">{t('templates.editor.default_title')}</h3>
          {document ? (
            <DocumentTexts template={template} body={body} />
          ) : (
            <MessagePreview
              channel={template.channel ?? 'email'}
              preview={localPreviewOf(body, template.fields)}
              hasAction={email && body.actionLabel !== null}
              paragraphs={email ? body.paragraphs.length : 0}
              footnotes={email ? body.footnotes.length : 0}
            />
          )}
        </div>
      )}
    </div>
  )
}

/** `YYYY-MM-DDTHH:mm` in WIB, the value of a `datetime-local` field. */
function wibInput(date: Date) {
  return new Date(date.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 16)
}

/** Now to 12 months ahead, like the Ringkasan's start time (§10); set on focus so both renders agree. */
function setScheduleBounds(input: HTMLInputElement) {
  const now = new Date()
  const latest = new Date(now)
  latest.setMonth(latest.getMonth() + 12)
  input.min = wibInput(now)
  input.max = wibInput(latest)
}
