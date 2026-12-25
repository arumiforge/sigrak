import vine from '@vinejs/vine'

/** Forms of the data review (§10, §12). The lengths match the database checks. */

const seen = {
  round: vine.number().withoutDecimals().positive(),
  fingerprint: vine.string().regex(/^[0-9a-f]{64}$/),
}

export const MAX_REMARKS = 50

export const ownerApproveValidator = vine.create(seen)

export const decideValidator = vine.create({
  ...seen,
  verdict: vine.enum(['approved', 'changes_requested', 'rejected'] as const),
  // The keys belong to the portion's kind; the service checks them.
  checklist: vine.record(vine.enum(['ok', 'na'] as const)).optional(),
  note: vine.string().trim().maxLength(2000).optional(),
  remarks: vine
    .array(
      vine.object({
        part: vine.string().maxLength(200),
        reason: vine.string().trim().minLength(1).maxLength(2000),
        proposed: vine.string().trim().maxLength(5000).optional(),
      })
    )
    .maxLength(MAX_REMARKS)
    .optional(),
})

export const stopValidator = vine.create({
  reason: vine.string().trim().minLength(1).maxLength(2000),
})
