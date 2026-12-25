import type { SettingEntry } from '../types.js'

/**
 * Data review by Tim Validasi (RS-62, D-701; docs/drafts/data-validation-flow.md §11).
 * Labels: `resources/lang/id/setting_labels/data_review.json`.
 */
export const dataReviewEntries: SettingEntry[] = [
  {
    // How many different validators must approve one portion; read in
    // app/curriculum/data_review/state.ts. A finished review keeps its result.
    key: 'data_review.validator_approvals',
    type: { kind: 'positive_count' },
    default: 1,
    allowed: (value) => typeof value === 'number' && value <= 5,
    levels: ['global'],
    lockable: false,
    changeBy: { staff: 'settings.manage' },
    ownerOnly: false,
    schoolApproval: 'none',
    preview: 'none',
    group: 'content_curriculum',
  },
]
