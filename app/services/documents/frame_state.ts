import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { settings } from '#configuration/settings'
import { texts } from '#configuration/texts'
import {
  FOOTER_KEY,
  LETTERHEAD_KEY,
  SIGNATURE_KEY,
  SIGNERS_KEY,
  documentRegistry,
  isSchoolLetterheadPath,
  type DocumentBody,
  type FooterBody,
  type LetterheadBody,
  type SignatureBody,
  type SignersBody,
} from '#configuration/templates/documents'
import { documentVersionOf } from '#configuration/templates/document_store'
import { readLetterhead } from './letterhead.js'
import {
  PRINT_FONTS,
  PRINT_PAPERS,
  compileSamplePage,
  type FrameState,
  type PrintFont,
  type PrintPaper,
} from './sample_page.js'
import type { TypstFormat, TypstRefusal } from './typst_compiler.js'

/** Why a sample page did not compile: Typst's refusal, or the letterhead's file is gone. */
export type DocumentRefusal = TypstRefusal | 'letterhead_missing'

export type DocumentResult =
  { ok: true; bytes: Buffer; warnings: string[] } | { ok: false; refusal: DocumentRefusal }

/**
 * The frame a school prints with (RS-76 part b, D-586), built from the
 * four document bodies, the letterhead's bytes and the print settings,
 * and the sample page compiled from it: the console's and the school's
 * previews and the compile check of every proposal and apply.
 */

export interface DocumentBodies {
  footer: FooterBody
  signature: SignatureBody
  letterhead: LetterheadBody | null
  signers: SignersBody | null
}

export interface PrintOptions {
  paper: PrintPaper
  font: PrintFont
}

/** `print.paper` and `print.font` in force for a school (Nasional without one). */
export async function printOptionsOf(
  schoolId: number | null,
  client?: QueryClientContract
): Promise<PrintOptions> {
  const values = await settings.getMany(['print.paper', 'print.font'], {
    schoolId,
    ...(client ? { client } : {}),
  })
  const paper = values['print.paper'] as PrintPaper
  const font = values['print.font'] as PrintFont
  return {
    paper: PRINT_PAPERS.includes(paper) ? paper : 'a4',
    font: PRINT_FONTS.includes(font) ? font : 'arial',
  }
}

/**
 * The frame state of the bodies; `letterheadBytes` stands for a file not
 * stored yet (a preview of an upload). A letterhead outside the school's
 * own folder (a Nasional page has none) is `compile_failed`; one whose
 * file cannot be read is `letterhead_missing`.
 */
export async function frameStateOf(
  bodies: DocumentBodies,
  schoolId: number | null,
  letterheadBytes?: Uint8Array
): Promise<FrameState | 'compile_failed' | 'letterhead_missing'> {
  let letterhead: FrameState['letterhead'] = null
  if (bodies.letterhead) {
    const file = bodies.letterhead.file
    let bytes: Uint8Array | null = letterheadBytes ?? null
    if (!bytes) {
      if (schoolId === null || !isSchoolLetterheadPath(file.path, schoolId)) {
        return 'compile_failed'
      }
      bytes = await readLetterhead(file)
    }
    if (!bytes) return 'letterhead_missing'
    letterhead = { file, bytes }
  }
  return {
    footer: bodies.footer,
    signature: bodies.signature,
    letterhead,
    signers: bodies.signers?.signers ?? null,
  }
}

/** The school's name for `{nama_sekolah}`, read where its row is visible; null without one. */
export async function schoolNameOf(client: QueryClientContract, schoolId: number | null) {
  if (schoolId === null) return null
  const row = (await client.from('schools').where('id', schoolId).select('name').first()) as
    { name: string | null } | undefined
  return row?.name ?? null
}

/**
 * Everything a sample page needs from the database, read in one
 * transaction: Typst never runs while a transaction holds a connection
 * or a row lock, so callers read this first and compile after it ends.
 */
export interface DocumentPage {
  schoolId: number | null
  bodies: DocumentBodies
  print: PrintOptions
  schoolName: string | null
}

/**
 * The page of a school (or Nasional) read with the client: the bodies in
 * force with `changes` laid over, the print settings and the school's
 * name.
 */
export async function documentPageAt(
  client: QueryClientContract,
  schoolId: number | null,
  changes: { key: string; body: DocumentBody | null }[] = []
): Promise<DocumentPage> {
  const bodies = await withDocumentChanges(
    await documentBodiesAt(client, schoolId),
    changes,
    schoolId
  )
  return {
    schoolId,
    bodies,
    print: await printOptionsOf(schoolId, client),
    schoolName: await schoolNameOf(client, schoolId),
  }
}

/**
 * Compiles the sample page (outside any transaction): a PNG for a
 * preview, a PDF for the compile check. A letterhead whose file is gone
 * is `letterhead_missing`; one not the school's fails as `compile_failed`.
 */
export async function compileDocumentSample(
  page: DocumentPage,
  options: {
    format: TypstFormat
    letterheadBytes?: Uint8Array
    /** Who asks: one compile per account and lane (see `compileTypst`). */
    account?: string
    /** A preview (after the checks); else a compile check. */
    preview?: boolean
  }
): Promise<DocumentResult> {
  const state = await frameStateOf(page.bodies, page.schoolId, options.letterheadBytes)
  if (typeof state === 'string') return { ok: false, refusal: state }
  const t = await texts.translatorFor(page.schoolId)
  return compileSamplePage(state, {
    ...page.print,
    schoolName: page.schoolName,
    t,
    format: options.format,
    ...(options.account ? { account: options.account } : {}),
    ...(options.preview ? { preview: true } : {}),
  })
}

/**
 * The bodies in force for a school (or Nasional), read with the client
 * (no cache: the change flow's own transaction): a frame part's active
 * Nasional version whose default has not moved, else its code default;
 * the school's own letterhead and signers, else none.
 */
export async function documentBodiesAt(
  client: QueryClientContract,
  schoolId: number | null
): Promise<DocumentBodies> {
  const t = await texts.translatorFor(schoolId)
  const frame = async (key: string) => {
    const { row } = await documentVersionOf(client, key, { level: 'global' })
    return row && row.status === 'active' ? row.body : documentRegistry.get(key).defaultBody(t)!
  }
  const own = async (key: string) => {
    if (schoolId === null) return null
    const { row } = await documentVersionOf(client, key, { level: 'school', schoolId })
    return row?.body ?? null
  }
  return {
    footer: (await frame(FOOTER_KEY)) as FooterBody,
    signature: (await frame(SIGNATURE_KEY)) as SignatureBody,
    letterhead: (await own(LETTERHEAD_KEY)) as LetterheadBody | null,
    signers: (await own(SIGNERS_KEY)) as SignersBody | null,
  }
}

/**
 * The bodies with changes laid over: a body replaces the key's, null
 * resets it (a frame part to its code default, a school's to none).
 */
export async function withDocumentChanges(
  bodies: DocumentBodies,
  changes: { key: string; body: DocumentBody | null }[],
  schoolId: number | null
): Promise<DocumentBodies> {
  const t = await texts.translatorFor(schoolId)
  const next = { ...bodies }
  for (const { key, body } of changes) {
    const value = body ?? documentRegistry.get(key).defaultBody(t)
    if (key === FOOTER_KEY) next.footer = value as FooterBody
    if (key === SIGNATURE_KEY) next.signature = value as SignatureBody
    if (key === LETTERHEAD_KEY) next.letterhead = value as LetterheadBody | null
    if (key === SIGNERS_KEY) next.signers = value as SignersBody | null
  }
  return next
}

/**
 * The compile check of the change flow (D-586): the page with the
 * changes laid over must compile as a PDF. Runs outside any transaction.
 * `compile_busy` says only that the server (or this account's earlier
 * check, still running or waiting) left no room to try. `account`: the
 * proposer or decider; none for the scheduled job.
 */
export async function documentPageCheck(
  page: DocumentPage,
  options: { account?: string } = {}
): Promise<'ok' | DocumentRefusal> {
  const result = await compileDocumentSample(page, {
    format: 'pdf',
    ...(options.account ? { account: options.account } : {}),
  })
  return result.ok ? 'ok' : result.refusal
}
