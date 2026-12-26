import type { ChecklistAnswers } from '../models/data_review.js'
import type { DataReviewKind } from '../models/data_review_unit.js'
import type { Portion } from './portion.js'

/**
 * The checklists of Tim Validasi (§9, D-364). The version is stored with
 * the answers: raise it when an item is added, removed or gets another
 * meaning. Texts: `data_review.checklists.<kind>.<key>`.
 */
export const CHECKLIST_VERSION = 1

/** When "Tidak berlaku" may be chosen; most items never allow it. */
type NotApplicable = 'no_cp' | 'no_topics' | 'always'

const CHECKLISTS: Record<DataReviewKind, Record<string, NotApplicable | null>> = {
  curriculum: {
    cp_official: 'no_cp',
    tp_covers_cp: 'no_cp',
    atp_and_jp: null,
    focus_linked: 'no_topics',
    issues_resolved: null,
    sources_noted: null,
  },
  calendar: {
    dates_official: null,
    holidays_told_apart: null,
    area_level_year: null,
    sources_noted: null,
  },
  catalog: {
    complete_and_unique: null,
    clear_wording: null,
    levels_fit: null,
    sources_noted: 'always',
  },
  taxonomy: {
    right_group: null,
    official_terms: null,
    no_duplicates: null,
    sources_noted: null,
  },
  regulation_registry: {
    identity_correct: null,
    validity_correct: null,
    links_official: null,
  },
  regulation: {
    summary_faithful: null,
    numbers_match: null,
    articles_noted: null,
    still_valid: null,
  },
  profile: {
    grades_phases_minutes: null,
    versions_correct: null,
    rules_match: null,
  },
  subjects: {
    names_and_codes: null,
    levels_correct: null,
    religions_match: null,
  },
}

export interface ChecklistItem {
  key: string
  naAllowed: boolean
}

export function checklistOf(portion: Pick<Portion, 'kind' | 'parts'>): ChecklistItem[] {
  const allowed: Record<NotApplicable, boolean> = {
    no_cp: !portion.parts.some(({ kind }) => kind.startsWith('cp_')),
    no_topics: !portion.parts.some(({ kind }) => kind === 'topic'),
    always: true,
  }
  return Object.entries(CHECKLISTS[portion.kind]).map(([key, when]) => ({
    key,
    naAllowed: when !== null && allowed[when],
  }))
}

/**
 * The answers as they are stored, or null when an item has none or says
 * "Tidak berlaku" where that is not allowed. Unknown keys are dropped.
 */
export function completeChecklist(
  portion: Pick<Portion, 'kind' | 'parts'>,
  answers: Record<string, 'ok' | 'na'>
): ChecklistAnswers | null {
  const items: ChecklistAnswers['items'] = {}
  for (const { key, naAllowed } of checklistOf(portion)) {
    const answer = Object.hasOwn(answers, key) ? answers[key] : undefined
    if (!answer || (answer === 'na' && !naAllowed)) return null
    items[key] = answer
  }
  return { version: CHECKLIST_VERSION, items }
}
