import type { HttpContext } from '@adonisjs/core/http'
import { requireRole } from '#accounts/http'
import { tenantTransaction } from '#tenancy/tenant_transaction'
import { contentDisposition } from '#services/storage/files_controller'
import { ImportFileError } from '../../imports/errors.js'
import { templateFileName } from '../../imports/template.js'
import { MAX_FILE_BYTES } from '../../imports/xlsx_guard.js'
import { currentYear, today, yearsOfSchool } from '../../school_year/academic_years.js'
import SchoolClass from '../../school_year/models/school_class.js'
import { StudentRuleError } from '../errors.js'
import {
  applyImport,
  importTemplateFile,
  maxImportRows,
  previewImport,
  type ImportReport,
  type ImportUpload,
  type Translate,
} from '../import.js'

/**
 * Impor data murid (RS-91 part b, D-686, D-687), operator only:
 * the page, the template download, the preview and *Simpan*. Both
 * POSTs take the `.xlsx` as the multipart field `file`, read it into
 * memory after every check (never to a temporary file), and render
 * the page again with the `report` prop; a file refused as a whole goes
 * back to the page with the message on the `file` field.
 */

const PAGE = '/murid/impor'
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
const MAX_MB = Math.round(MAX_FILE_BYTES / (1024 * 1024))

function translate(ctx: HttpContext): Translate {
  return (key, params) => ctx.i18n.t(key, params ?? {})
}

/** What the page shows besides a report. */
async function pageProps() {
  return tenantTransaction(async () => {
    const now = today()
    const year = currentYear(await yearsOfSchool(), now)
    const running = year && year.endsOn.toISODate()! >= now.toISODate()! ? year : null
    const classes = running
      ? await SchoolClass.query().where('academic_year_id', running.id).count('* as total').first()
      : null
    return {
      maxRows: await maxImportRows(),
      maxSizeMb: MAX_MB,
      currentYear: running?.name ?? null,
      hasClasses: Number(classes?.$extras.total ?? 0) > 0,
    }
  })
}

/**
 * The upload's bytes, read from the request stream into memory. Both
 * POSTs are in `multipart.processManually` (config/bodyparser.ts), so
 * the body is read only here, after the session, CSRF, sign-in, school,
 * throttle and role checks, and the file never touches the disk
 * (D-687): a refused request leaves nothing behind.
 */
async function uploaded(ctx: HttpContext): Promise<ImportUpload> {
  // A body that is not multipart (JSON, a plain form) has no stream to read.
  const multipart = ctx.request.multipart as typeof ctx.request.multipart | undefined
  if (!multipart) throw new ImportFileError('file_required')
  const chunks: Buffer[] = []
  let size = 0
  let fileName: string | null = null
  let tooLarge = false
  multipart.onFile('file', {}, async (part, report) => {
    const first = fileName === null
    if (first) fileName = part.filename ?? ''
    for await (const chunk of part as AsyncIterable<Buffer>) {
      // Reports keep the body parser's overall limit; only the first file counts.
      await report(chunk)
      if (!first || tooLarge) continue
      size += chunk.length
      if (size > MAX_FILE_BYTES) {
        tooLarge = true
        chunks.length = 0
      } else {
        chunks.push(chunk)
      }
    }
    return {}
  })
  try {
    await multipart.process()
  } catch (error) {
    if ((error as { code?: string }).code === 'E_REQUEST_ENTITY_TOO_LARGE') tooLarge = true
    else throw error
  }
  if (tooLarge) throw new ImportFileError('too_large', { max_mb: MAX_MB })
  if (fileName === null) throw new ImportFileError('file_required')
  return { bytes: Buffer.concat(chunks), fileName }
}

async function handle(
  ctx: HttpContext,
  work: (upload: ImportUpload, t: Translate) => Promise<ImportReport>
) {
  requireRole(ctx, 'operator')
  const t = translate(ctx)
  try {
    const report = await work(await uploaded(ctx), t)
    return ctx.inertia.render('students/import', { ...(await pageProps()), report })
  } catch (error) {
    if (error instanceof ImportFileError) {
      const message = t(`students.import.file_errors.${error.reason}`, error.params)
      // Only the error: the page has no fields to restore, and a JSON or
      // form body must not land in the session (`backWithFieldError`
      // flashes the input).
      ctx.session.flash('inputErrorsBag', { file: [message] })
      return ctx.response.redirect().toPath(PAGE)
    }
    if (error instanceof StudentRuleError) {
      ctx.session.flash('error', t(error.key, error.params))
      return ctx.response.redirect().toPath(PAGE)
    }
    throw error
  }
}

export default class StudentImportController {
  async show(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    return ctx.inertia.render('students/import', { ...(await pageProps()), report: null })
  }

  async template(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    const t = translate(ctx)
    const bytes = await tenantTransaction(() => importTemplateFile(t))
    const name = templateFileName(t('students.import.template.file_name'), today())
    ctx.response.header('Content-Type', XLSX_TYPE)
    ctx.response.header('Content-Disposition', contentDisposition(name))
    ctx.response.header('Cache-Control', 'no-store')
    ctx.response.header('X-Content-Type-Options', 'nosniff')
    return ctx.response.send(bytes)
  }

  async preview(ctx: HttpContext) {
    return handle(ctx, previewImport)
  }

  /** A reload of the preview's address shows the empty page. */
  async previewReload(ctx: HttpContext) {
    requireRole(ctx, 'operator')
    return ctx.response.redirect().toPath(PAGE)
  }

  async store(ctx: HttpContext) {
    return handle(ctx, applyImport)
  }
}
