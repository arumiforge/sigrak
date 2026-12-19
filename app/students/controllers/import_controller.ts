import { readFile, rm } from 'node:fs/promises'
import type { HttpContext } from '@adonisjs/core/http'
import { backWithFieldError, requireRole } from '#accounts/http'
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
 * POSTs take the `.xlsx` as the multipart field `file`, read it in the
 * request, delete its temporary file before anything else, and render
 * the page again with the `report` prop; a file refused as a whole goes
 * back to the page with the message on the `file` field.
 */

const PAGE = '/murid/impor'
/**
 * The page component. The frontend part of RS-91 b1 adds
 * `inertia/pages/students/import.tsx`; until then the generated page
 * names do not list it, hence the cast (a no-op once the page exists).
 */
const COMPONENT = 'students/import' as Parameters<HttpContext['inertia']['render']>[0]
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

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
      maxSizeMb: Math.round(MAX_FILE_BYTES / (1024 * 1024)),
      currentYear: running?.name ?? null,
      hasClasses: Number(classes?.$extras.total ?? 0) > 0,
    }
  })
}

/** The upload's bytes; its temporary file is gone when this returns. */
async function uploaded(ctx: HttpContext): Promise<ImportUpload> {
  const upload = ctx.request.file('file', { size: MAX_FILE_BYTES })
  try {
    if (!upload) throw new ImportFileError('file_required')
    if (!upload.isValid || !upload.tmpPath) {
      if (upload.errors.some((error) => error.type === 'size')) {
        throw new ImportFileError('too_large', {
          max_mb: Math.round(MAX_FILE_BYTES / (1024 * 1024)),
        })
      }
      throw new ImportFileError('not_xlsx')
    }
    return { bytes: await readFile(upload.tmpPath), fileName: upload.clientName }
  } finally {
    // The file holds pupils' personal data: never kept past the request (D-687).
    if (upload?.tmpPath) await rm(upload.tmpPath, { force: true }).catch(() => {})
  }
}

async function handle(
  ctx: HttpContext,
  work: (upload: ImportUpload, t: Translate) => Promise<ImportReport>
) {
  requireRole(ctx, 'operator')
  const t = translate(ctx)
  try {
    const report = await work(await uploaded(ctx), t)
    return ctx.inertia.render(COMPONENT, { ...(await pageProps()), report })
  } catch (error) {
    if (error instanceof ImportFileError) {
      const message = t(`students.import.file_errors.${error.reason}`, error.params)
      return backWithFieldError(ctx, PAGE, 'file', message)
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
    return ctx.inertia.render(COMPONENT, { ...(await pageProps()), report: null })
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
