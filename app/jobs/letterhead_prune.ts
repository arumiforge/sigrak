import { pruneLetterheads } from '#services/documents/letterhead'

/**
 * `default` queue job behind the daily schedule (app/jobs/schedule.ts):
 * removes letterhead files no template version and no open request
 * names, written more than a day ago (RS-76 part b, D-586): uploads
 * never proposed, drafts replaced, and images of requests closed since.
 * Running it twice is harmless.
 */
export const letterheadPrune = {
  jobName: 'letterhead-prune',
  async handle() {
    return { removed: await pruneLetterheads() }
  },
}
