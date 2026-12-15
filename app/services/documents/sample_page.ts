import { readFile } from 'node:fs/promises'
import app from '@adonisjs/core/services/app'
import type { MailTranslate } from '#mails/action_mail'
import { fillFields, segmentsOf } from '#configuration/templates/body'
import type {
  FooterBody,
  LetterheadFile,
  SignatureBody,
  Signer,
} from '#configuration/templates/documents'
import { APP_TIMEZONE, formatShortDate } from '#services/i18n/format'
import { compileTypst, type TypstFormat, type TypstResult } from './typst_compiler.js'

/**
 * The sample page of the print frame (RS-76 part b, D-586): the frame
 * (`resources/typst/frame.typ`) around a heading, two paragraphs of
 * neutral text and the signature block, with no pupil's data. The
 * console previews a frame part with it; the school previews its
 * letterhead and signers; every proposal and apply of a document
 * template compiles it and is refused when Typst fails.
 *
 * Every text reaches Typst through `data.json`; the fields are filled
 * here, except the page number and count, which Typst fills.
 */

export type PrintPaper = 'a4' | 'f4'
export type PrintFont = 'arial' | 'times_new_roman'

export const PRINT_PAPERS: readonly PrintPaper[] = ['a4', 'f4']
export const PRINT_FONTS: readonly PrintFont[] = ['arial', 'times_new_roman']

/** The fonts the servers carry (Liberation, metric-compatible with Arial and Times New Roman). */
export const FONT_FAMILIES: Record<PrintFont, string> = {
  arial: 'Liberation Sans',
  times_new_roman: 'Liberation Serif',
}

export interface FrameState {
  footer: FooterBody
  signature: SignatureBody
  /** The letterhead with its bytes, or none. */
  letterhead: { file: Pick<LetterheadFile, 'mime' | 'width' | 'height'>; bytes: Uint8Array } | null
  /** The school's signers; none shows sample signers. */
  signers: Signer[] | null
}

export interface SampleOptions {
  paper: PrintPaper
  font: PrintFont
  /** `{nama_sekolah}`; none shows a sample name. */
  schoolName: string | null
  t: MailTranslate
  format: TypstFormat
  now?: Date
  /** Who asks: one compile per account and lane (see `compileTypst`). */
  account?: string
  /** A preview (after the checks); else a compile check. */
  preview?: boolean
}

const sources = new Map<string, string>()

/** A Typst source of `resources/typst`, read once per process. */
async function source(name: 'frame.typ' | 'sample.typ') {
  const cached = sources.get(name)
  if (cached !== undefined) return cached
  const text = await readFile(app.makePath('resources/typst', name), 'utf8')
  sources.set(name, text)
  return text
}

/** "15 Desember 2026" in WIB, the date under a signature. */
export function longDate(value: Date) {
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: APP_TIMEZONE,
  }).format(value)
}

/** The footer as Typst reads it: fixed text, the page fields left for Typst. */
function footerSegments(text: string, values: Record<string, string>) {
  return segmentsOf(text, new Map()).map((segment) => {
    if (segment.type === 'text') return { type: 'text', value: segment.value }
    if (segment.name === 'halaman' || segment.name === 'jumlah_halaman') {
      return { type: 'field', name: segment.name }
    }
    return { type: 'text', value: values[segment.name] ?? '' }
  })
}

/** The `data.json` of the sample page (exported for the tests). */
export function sampleData(state: FrameState, options: SampleOptions) {
  const t = options.t
  const now = options.now ?? new Date()
  const values = {
    nama_sekolah: options.schoolName ?? t('print.sample.school_name'),
    tanggal_cetak: formatShortDate(now),
    tempat: t('print.sample.place'),
    tanggal: longDate(now),
  }
  const signers = state.signers ?? [
    {
      role: 'principal' as const,
      title: t('print.sample.principal_position'),
      name: t('print.sample.principal_name'),
      nip: null,
    },
    {
      role: 'other' as const,
      title: t('print.sample.teacher_position'),
      name: t('print.sample.teacher_name'),
      nip: null,
    },
  ]
  const letterhead = state.letterhead
  return {
    paper: options.paper,
    font: FONT_FAMILIES[options.font],
    letterhead: letterhead
      ? {
          file: letterhead.file.mime === 'image/png' ? 'letterhead.png' : 'letterhead.jpg',
          width: letterhead.file.width,
          height: letterhead.file.height,
        }
      : null,
    footer: footerSegments(state.footer.text, values),
    signature: {
      placeDate: fillFields(state.signature.placeDate, values),
      acknowledgement: fillFields(state.signature.acknowledgement, values),
    },
    signers: signers.map((signer) => ({ title: signer.title, name: signer.name, nip: signer.nip })),
    labels: { nip: t('print.labels.nip') },
    sample: {
      heading: t('print.sample.heading'),
      paragraphs: [t('print.sample.paragraph_1'), t('print.sample.paragraph_2')],
    },
  }
}

/** Compiles the sample page: a PNG of its first page (previews) or a PDF (checks). */
export async function compileSamplePage(
  state: FrameState,
  options: SampleOptions
): Promise<TypstResult> {
  const data = sampleData(state, options)
  const files: Record<string, string | Uint8Array> = { 'frame.typ': await source('frame.typ') }
  if (state.letterhead && data.letterhead) files[data.letterhead.file] = state.letterhead.bytes
  return compileTypst({
    main: await source('sample.typ'),
    files,
    data,
    format: options.format,
    ...(options.account ? { account: options.account } : {}),
    ...(options.preview ? { preview: true } : {}),
  })
}
