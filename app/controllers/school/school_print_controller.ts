import { readFile, rm } from 'node:fs/promises'
import type { HttpContext } from '@adonisjs/core/http'
import vine from '@vinejs/vine'
import { DateTime } from 'luxon'
import {
  ChangeRefusedException,
  summarize,
  type AnyChangeInput,
  type SchoolMember,
} from '#configuration/changes'
import { templateProblem, type TemplateProblem } from '#configuration/templates/body'
import {
  LETTERHEAD_KEY,
  LETTERHEAD_MAX_WIDTH,
  LETTERHEAD_RULES,
  SIGNERS_KEY,
  documentBodyProblems,
  documentRegistry,
  letterheadImageUrl,
  type LetterheadBody,
  type LetterheadFile,
  type SignersBody,
} from '#configuration/templates/documents'
import { documentVersionOf } from '#configuration/templates/document_store'
import type { TemplateChangeInput } from '#configuration/templates/flow'
import { texts } from '#configuration/texts'
import {
  SUMMARY_PATH,
  draftOf,
  letterheadPathOf,
  liveDraftOf,
  memberOf,
  mergeIntoSchoolDraft,
  proposerOf,
} from '#controllers/school/school_settings_controller'
import { refusalMessage } from '#controllers/staff/setting_changes_controller'
import {
  compileDocumentSample,
  documentPageAt,
  printOptionsOf,
  type DocumentRefusal,
} from '#services/documents/frame_state'
import {
  checkLetterhead,
  dropUnusedLetterhead,
  oversizedLetterhead,
  readLetterhead,
  storeLetterheadUpload,
  stripImageMetadata,
  type ImageFacts,
} from '#services/documents/letterhead'
import { pngDataUrl } from '#services/documents/typst_compiler'
import { tenantTransaction } from '#tenancy/tenant_transaction'

/**
 * Sekolah: Pengaturan sekolah › Kop dan tanda tangan (RS-76 part b,
 * D-031, D-586). The operator and the principal see the school's
 * letterhead and signers, preview the sample page with a draft, and
 * propose a new letterhead or signers (or "Kembalikan ke bawaan": none)
 * through the Ringkasan of Pengaturan sekolah; the operator's change
 * waits for the principal. The image of a letterhead is served only to
 * the school's own members, for a version or a waiting request of the
 * school or the member's own draft.
 *
 * A letterhead is checked by its content (PNG or JPEG signature, size
 * from the header, D-031 rules) and stored when it is drafted, named by
 * its sha256; a file nothing names is pruned after 30 days.
 */

const PAGE_PATH = '/pengaturan-sekolah/kop-dan-tanda-tangan'

const signersValidator = vine.compile(
  vine.object({
    /** The signers as a JSON string; absent with `reset`. */
    signers: vine.string().maxLength(20_000).optional(),
    reset: vine.boolean().optional(),
  })
)

const letterheadValidator = vine.compile(vine.object({ reset: vine.boolean().optional() }))

const previewValidator = vine.compile(
  vine.object({ signers: vine.string().maxLength(20_000).optional() })
)

type Problem = { path: string; rule: string; message: string }

function problemsOf(ctx: HttpContext, problems: TemplateProblem[]): Problem[] {
  return problems.map((problem) => ({
    path: problem.path,
    rule: problem.rule,
    message: ctx.i18n.t(problem.messageKey, problem.params ?? {}),
  }))
}

function compileProblem(ctx: HttpContext, refusal: DocumentRefusal): Problem {
  return { path: '', rule: refusal, message: ctx.i18n.t(`configuration.refused.${refusal}`) }
}

/**
 * The uploaded `letterhead` file, checked: its bytes and facts, or the
 * problems. One over the size limit is refused by its size alone, before
 * it is read. Null without a file.
 */
async function uploadedLetterhead(
  ctx: HttpContext
): Promise<
  | { bytes: Buffer; facts: ImageFacts; problems: [] }
  | { bytes: null; problems: TemplateProblem[] }
  | null
> {
  const upload = ctx.request.file('letterhead')
  if (!upload?.tmpPath) return null
  if (upload.size > LETTERHEAD_RULES.maxBytes) {
    return { bytes: null, problems: oversizedLetterhead(upload.size) }
  }
  const bytes = await readFile(upload.tmpPath)
  const checked = checkLetterhead(bytes)
  if (checked.problems.length > 0) return { bytes: null, problems: checked.problems }
  // The bytes without metadata, as they are stored: a preview shows what will print.
  return {
    bytes: stripImageMetadata(bytes, checked.facts.mime!)!,
    facts: checked.facts,
    problems: [],
  }
}

/**
 * Runs an action that may receive a file and removes every uploaded
 * temporary file afterwards, on every path (a refused form, a reset
 * sent with a file, an error).
 */
async function removingUploads<T>(ctx: HttpContext, work: () => Promise<T>): Promise<T> {
  try {
    return await work()
  } finally {
    const files = Object.values(ctx.request.allFiles()).flat()
    await Promise.all(
      files.map((file) =>
        file.tmpPath ? rm(file.tmpPath, { force: true }).catch(() => {}) : undefined
      )
    )
  }
}

/** The signers sent as a JSON string, parsed and normalised, with their problems. */
function sentSigners(raw: string): { body: SignersBody | null; problems: TemplateProblem[] } {
  let value: unknown
  try {
    value = JSON.parse(raw)
  } catch {
    return { body: null, problems: [templateProblem('signers', 'invalid_body')] }
  }
  // The page may send the list itself.
  if (Array.isArray(value)) value = { signers: value }
  const problems = documentBodyProblems(SIGNERS_KEY, value)
  if (problems.length > 0) return { body: null, problems }
  return { body: documentRegistry.get(SIGNERS_KEY).parse(value) as SignersBody, problems: [] }
}

const target = (member: SchoolMember) => ({ level: 'school' as const, schoolId: member.schoolId })

const isoOf = (value: string | null | undefined) => (value ? DateTime.fromISO(value).toISO() : null)

export default class SchoolPrintController {
  /** The page: the letterhead and signers in force, what waits, the rules and print settings. */
  async index(ctx: HttpContext) {
    const member = memberOf(ctx)
    const loaded = await tenantTransaction(
      async (client) => {
        const letterhead = await documentVersionOf(client, LETTERHEAD_KEY, target(member))
        const signers = await documentVersionOf(client, SIGNERS_KEY, target(member))
        const open = (await client
          .from('setting_change_items')
          .where({
            subject_kind: 'template',
            is_open: true,
            level: 'school',
            school_id: member.schoolId,
          })
          .whereIn('subject_key', [LETTERHEAD_KEY, SIGNERS_KEY])
          .select('subject_key')) as { subject_key: string }[]
        return {
          letterhead: letterhead.row,
          signers: signers.row,
          open: new Set(open.map((row) => row.subject_key)),
          print: await printOptionsOf(member.schoolId, client),
        }
      },
      { schoolId: member.schoolId, userId: member.userId }
    )
    const t = await texts.translatorFor(member.schoolId)
    const file = (loaded.letterhead?.body as LetterheadBody | undefined)?.file ?? null
    return ctx.inertia.render('school/settings_print', {
      letterhead:
        file && loaded.letterhead
          ? {
              imageUrl: letterheadImageUrl(file),
              width: file.width,
              height: file.height,
              version: loaded.letterhead.version,
              updatedAt: isoOf(loaded.letterhead.createdAt),
            }
          : null,
      signers: {
        signers: (loaded.signers?.body as SignersBody | undefined)?.signers ?? [],
        version: loaded.signers?.version ?? null,
      },
      pending: {
        letterhead: loaded.open.has(LETTERHEAD_KEY),
        signers: loaded.open.has(SIGNERS_KEY),
      },
      headTitle: t('print.signers.principal_position'),
      rules: {
        minWidth: LETTERHEAD_RULES.minWidth,
        minRatio: LETTERHEAD_RULES.minRatio,
        maxRatio: LETTERHEAD_RULES.maxRatio,
        maxBytes: LETTERHEAD_RULES.maxBytes,
        maxWidth: LETTERHEAD_MAX_WIDTH,
        types: [...LETTERHEAD_RULES.types],
      },
      print: loaded.print,
      // memberOf admits the operator and the principal only; both propose (D-586).
      can: {
        propose: member.role === 'operator' || member.role === 'principal',
        approve: member.role === 'principal',
      },
    })
  }

  /**
   * "Pratinjau": the sample page as a PNG with the draft letterhead and
   * signers (each optional; the school's own otherwise). A draft that
   * fails a rule, or a page that does not compile, is 422 `{ problems }`.
   */
  async preview(ctx: HttpContext) {
    return removingUploads(ctx, () => this.#preview(ctx))
  }

  async #preview(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { signers: rawSigners } = await ctx.request.validateUsing(previewValidator)
    const problems: TemplateProblem[] = []
    const upload = await uploadedLetterhead(ctx)
    const bytes = upload?.bytes ?? null
    let draftLetterhead: LetterheadBody | null = null
    if (upload) problems.push(...upload.problems)
    if (upload?.bytes) {
      // Not stored: the bytes go to Typst as they are.
      draftLetterhead = {
        file: {
          path: '',
          sha256: '',
          mime: upload.facts.mime!,
          width: upload.facts.width!,
          height: upload.facts.height!,
          bytes: upload.facts.bytes,
        },
      }
    }
    let draftSigners: SignersBody | null = null
    if (rawSigners !== undefined) {
      const sent = sentSigners(rawSigners)
      problems.push(...sent.problems)
      draftSigners = sent.body
    }
    if (problems.length > 0) {
      return ctx.response.unprocessableEntity({ problems: problemsOf(ctx, problems) })
    }
    // Read in the transaction, compiled after it ends (no connection held while Typst runs).
    const page = await tenantTransaction((client) => documentPageAt(client, member.schoolId), {
      schoolId: member.schoolId,
      userId: member.userId,
    })
    const result = await compileDocumentSample(
      {
        ...page,
        bodies: {
          ...page.bodies,
          letterhead: draftLetterhead ?? page.bodies.letterhead,
          signers: draftSigners ?? page.bodies.signers,
        },
      },
      {
        format: 'png',
        letterheadBytes: draftLetterhead && bytes ? bytes : undefined,
        account: `school_user_${member.userId}`,
        preview: true,
      }
    )
    if (!result.ok) {
      return ctx.response.unprocessableEntity({ problems: [compileProblem(ctx, result.refusal)] })
    }
    return ctx.response.json({ image: pngDataUrl(result.bytes) })
  }

  /** "Lanjut ke ringkasan" for the letterhead: a new image, or `reset` (no letterhead). */
  async letterhead(ctx: HttpContext) {
    return removingUploads(ctx, () => this.#letterhead(ctx))
  }

  async #letterhead(ctx: HttpContext) {
    const member = memberOf(ctx)
    const { reset } = await ctx.request.validateUsing(letterheadValidator)
    const fieldError = (messages: string[]) => {
      ctx.session.flash('inputErrorsBag', { letterhead: [messages.join(' ')] })
      return ctx.response.redirect().toPath(PAGE_PATH)
    }
    let input: TemplateChangeInput
    let created: string | undefined
    if (reset) {
      input = { subject: 'template', key: LETTERHEAD_KEY, target: target(member), clear: true }
    } else {
      const upload = await uploadedLetterhead(ctx)
      if (!upload) return fieldError([ctx.i18n.t('configuration.templates.problems.image_missing')])
      if (!upload.bytes) {
        return fieldError(problemsOf(ctx, upload.problems).map((problem) => problem.message))
      }
      const stored = await storeLetterheadUpload(member.schoolId, upload.bytes, upload.facts)
      const file: LetterheadFile = stored.file
      if (stored.created) created = file.path
      input = { subject: 'template', key: LETTERHEAD_KEY, target: target(member), body: { file } }
    }
    const drafted = await this.#draft(ctx, member, input, fieldError, created)
    // A file this member's own upload created goes once the draft no longer names it, unless a
    // version or an open request of the school does; any other file is left to the weekly prune.
    const named = new Set((draftOf(ctx, member)?.inputs ?? []).map(letterheadPathOf))
    const candidates = drafted.ok
      ? drafted.replaced.map(letterheadPathOf).filter((path) => drafted.ownUploads.includes(path!))
      : [created]
    for (const path of new Set(candidates)) {
      if (path && !named.has(path)) await dropUnusedLetterhead(member, path)
    }
    return drafted.response
  }

  /** "Lanjut ke ringkasan" for the signers: the list as JSON, or `reset` (none). */
  async signers(ctx: HttpContext) {
    return removingUploads(ctx, () => this.#signers(ctx))
  }

  async #signers(ctx: HttpContext) {
    const member = memberOf(ctx)
    const given = await ctx.request.validateUsing(signersValidator)
    const fieldErrors = (problems: Problem[]) => {
      const bag: Record<string, string[]> = {}
      for (const problem of problems) {
        const field = problem.path.startsWith('signers') ? problem.path : 'signers'
        ;(bag[field] ??= []).push(problem.message)
      }
      for (const field of Object.keys(bag)) bag[field] = [bag[field].join(' ')]
      ctx.session.flash('inputErrorsBag', bag)
      return ctx.response.redirect().toPath(PAGE_PATH)
    }
    let input: TemplateChangeInput
    if (given.reset) {
      input = { subject: 'template', key: SIGNERS_KEY, target: target(member), clear: true }
    } else {
      const sent = sentSigners(given.signers ?? '')
      if (!sent.body) return fieldErrors(problemsOf(ctx, sent.problems))
      input = { subject: 'template', key: SIGNERS_KEY, target: target(member), body: sent.body }
    }
    const drafted = await this.#draft(ctx, member, input, (messages) =>
      fieldErrors(messages.map((message) => ({ path: 'signers', rule: 'refused', message })))
    )
    return drafted.response
  }

  /**
   * The image of a letterhead (by its sha256) that a version or a
   * waiting request of the school names, or the member's own draft while
   * it lasts (the Ringkasan shows it before it is sent); 404 otherwise,
   * also for a closed request or an expired draft. Never cached by the
   * browser or a proxy.
   */
  async image(ctx: HttpContext) {
    const member = memberOf(ctx)
    const sha256 = String(ctx.params.sha256)
    const draft = liveDraftOf(ctx, member)
    const drafted = draft?.inputs.find(
      (input): input is TemplateChangeInput =>
        'subject' in input &&
        input.subject === 'template' &&
        input.key === LETTERHEAD_KEY &&
        (input.body as LetterheadBody | undefined)?.file?.sha256 === sha256
    )
    const file =
      (drafted?.body as LetterheadBody | undefined)?.file ??
      (await tenantTransaction((client) => namedLetterhead(client, member.schoolId, sha256), {
        schoolId: member.schoolId,
        userId: member.userId,
      }))
    const parsed = file ? documentRegistry.get(LETTERHEAD_KEY).parse({ file }) : null
    const path = (parsed as LetterheadBody | null)?.file.path
    // A path of another school is never served, whatever row names it.
    if (!parsed || !path?.startsWith(`letterheads/s${member.schoolId}/`)) {
      return ctx.response.notFound()
    }
    const bytes = await readLetterhead((parsed as LetterheadBody).file)
    if (!bytes) return ctx.response.notFound()
    const mime = (parsed as LetterheadBody).file.mime
    ctx.response.header('Cache-Control', 'private, no-store')
    ctx.response.header('Content-Type', mime)
    ctx.response.header(
      'Content-Disposition',
      `inline; filename="kop.${mime === 'image/png' ? 'png' : 'jpg'}"`
    )
    ctx.response.header('X-Content-Type-Options', 'nosniff')
    return ctx.response.send(bytes)
  }

  /**
   * Checks the input through the change flow and adds it to the member's
   * draft for the Ringkasan, next to the settings and terms already in
   * it (the same template's earlier input is replaced and returned).
   */
  async #draft(
    ctx: HttpContext,
    member: SchoolMember,
    input: TemplateChangeInput,
    refused: (messages: string[]) => unknown,
    created?: string
  ): Promise<
    | { ok: true; replaced: unknown[]; ownUploads: string[]; response: unknown }
    | { ok: false; response: unknown }
  > {
    let merged: { replaced: unknown[]; ownUploads: string[] }
    try {
      const summary = await summarize(proposerOf(member), [input as AnyChangeInput])
      merged = mergeIntoSchoolDraft(ctx, member, input, summary, created)
    } catch (error) {
      if (!(error instanceof ChangeRefusedException)) throw error
      const messages = error.templateProblems?.length
        ? problemsOf(ctx, error.templateProblems).map((problem) => problem.message)
        : [refusalMessage(ctx, error)]
      return { ok: false, response: refused(messages) }
    }
    return { ok: true, ...merged, response: ctx.response.redirect().toPath(SUMMARY_PATH) }
  }
}

/**
 * The letterhead file of the school's version or waiting change item
 * with this sha256 (RLS keeps the reads to the school's own rows; the school is
 * named as well).
 */
async function namedLetterhead(
  client: Parameters<Parameters<typeof tenantTransaction>[0]>[0],
  schoolId: number,
  sha256: string
): Promise<unknown> {
  const version = (await client
    .from('template_versions')
    .where({ template_kind: 'document', template_key: LETTERHEAD_KEY, school_id: schoolId })
    .whereRaw(`body #>> '{file,sha256}' = ?`, [sha256])
    .select(client.raw(`body -> 'file' as file`))
    .first()) as { file: unknown } | undefined
  if (version) return version.file
  const item = (await client
    .from('setting_change_items')
    .where({
      subject_kind: 'template',
      subject_key: LETTERHEAD_KEY,
      level: 'school',
      school_id: schoolId,
      // A waiting request only: a closed one's image is not served (the log falls back).
      is_open: true,
    })
    .where((query) =>
      query
        .whereRaw(`new_value #>> '{file,sha256}' = ?`, [sha256])
        .orWhereRaw(`old_value #>> '{file,sha256}' = ?`, [sha256])
    )
    .select('new_value', 'old_value')
    .first()) as { new_value: unknown; old_value: unknown } | undefined
  if (!item) return null
  const sideOf = (value: unknown) => (value as LetterheadBody | null)?.file
  return sideOf(item.new_value)?.sha256 === sha256 ? sideOf(item.new_value) : sideOf(item.old_value)
}
