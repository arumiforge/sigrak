import type { QueryClientContract } from '@adonisjs/lucid/types/database'
import { settings } from '#configuration/settings'
import { texts } from '#configuration/texts'
import {
  FOOTER_KEY,
  LETTERHEAD_KEY,
  SIGNATURE_KEY,
  SIGNERS_KEY,
  documentRegistry,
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
import type { TypstFormat, TypstResult } from './typst_compiler.js'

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
 * stored yet (a preview of an upload). Null when the letterhead's file
 * cannot be read.
 */
export async function frameStateOf(
  bodies: DocumentBodies,
  letterheadBytes?: Uint8Array
): Promise<FrameState | null> {
  let letterhead: FrameState['letterhead'] = null
  if (bodies.letterhead) {
    const bytes = letterheadBytes ?? (await readLetterhead(bodies.letterhead.file))
    if (!bytes) return null
    letterhead = { file: bodies.letterhead.file, bytes }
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
 * Compiles the sample page of the bodies for a school (or Nasional): a
 * PNG for a preview, a PDF for the compile check. A letterhead whose file
 * is gone fails as `compile_failed`.
 */
export async function compileDocumentSample(input: {
  schoolId: number | null
  bodies: DocumentBodies
  format: TypstFormat
  client?: QueryClientContract
  letterheadBytes?: Uint8Array
  schoolName?: string | null
  print?: PrintOptions
}): Promise<TypstResult> {
  const state = await frameStateOf(input.bodies, input.letterheadBytes)
  if (!state) return { ok: false, refusal: 'compile_failed' }
  const print = input.print ?? (await printOptionsOf(input.schoolId, input.client))
  const t = await texts.translatorFor(input.schoolId)
  return compileSamplePage(state, {
    ...print,
    schoolName: input.schoolName ?? null,
    t,
    format: input.format,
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
 * The compile check of the change flow (D-586): the sample page of the
 * school (or Nasional) with the changes laid over must compile, as a
 * PDF; true when it does not.
 */
export async function documentCompileFails(
  client: QueryClientContract,
  schoolId: number | null,
  changes: { key: string; body: DocumentBody | null }[]
) {
  const bodies = await withDocumentChanges(
    await documentBodiesAt(client, schoolId),
    changes,
    schoolId
  )
  const result = await compileDocumentSample({
    schoolId,
    bodies,
    format: 'pdf',
    client,
    schoolName: await schoolNameOf(client, schoolId),
  })
  return !result.ok
}
