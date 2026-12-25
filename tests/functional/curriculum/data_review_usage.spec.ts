import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import db from '@adonisjs/lucid/services/db'
import type { SchoolLevel } from '#levels/school_levels'
import { requiredVersions, subjectUsage } from '../../../app/curriculum/data_review/usage.js'
import { PolicyProfileResolver } from '../../../app/curriculum/policy/policy_profile_resolver.js'
import { createPortion } from './data_review_fixtures.js'

/**
 * `subjectUsage` asks only for the versions the asking level uses
 * (docs/drafts/data-validation-flow.md §8): SMP Matematika is shared
 * with MTs, and each level has its own JP version.
 */

const TOPICS = 'SIGRAK-SMP-2026-R1'
const CP = 'CP-UMUM-SMP-BSKAP-046-2025'
const SMP_JP = 'STRUKTUR-SMP-PERMENDIKDASMEN-13-2025'
const MTS_JP = 'ALOKASI-MTS-KMA-1503-2025'

const usable = { usable: true }
const notActive = { usable: false, reason: 'version_not_active' }

/** The app role may not read the table yet (P5-04), so the tests ask as the owner. */
async function usageOf(level: SchoolLevel) {
  PolicyProfileResolver.clearCache()
  return subjectUsage(
    { schoolYear: '2026/2027', level, region: null, grade: 7, subjectCode: 'MTK' },
    db.connection('owner')
  )
}

async function setVersion(code: string, kind: string, status: 'draft' | 'active') {
  const now = new Date()
  await db
    .connection('owner')
    .table('curriculum_versions')
    .insert({
      code,
      kind,
      name: code,
      status,
      published_at: status === 'active' ? now : null,
      meta: '{}',
      created_at: now,
      updated_at: now,
    })
    .knexQuery.onConflict('code')
    .merge(['status', 'published_at'])
}

test.group('Data review | usage per level', (group) => {
  group.each.setup(() => testUtils.db('owner').truncate())
  group.each.setup(async () => {
    await createPortion(TOPICS, 'MTK', {
      phase: 'D',
      level: 'smp',
      used_by_levels: ['mts'],
      version_codes: [MTS_JP, CP, TOPICS, SMP_JP],
      key: `curriculum:${TOPICS}:MTK:D`,
    })
    await setVersion(TOPICS, 'topics', 'active')
    await setVersion(CP, 'cp', 'active')
    return () => PolicyProfileResolver.clearCache()
  })

  test("a level's JP version blocks only that level", async ({ assert }) => {
    // Neither JP version is imported yet.
    assert.deepEqual(await usageOf('smp'), notActive)
    assert.deepEqual(await usageOf('mts'), notActive)

    await setVersion(SMP_JP, 'structure', 'active')
    assert.deepEqual(await usageOf('smp'), usable)
    assert.deepEqual(await usageOf('mts'), notActive)
    await setVersion(MTS_JP, 'structure', 'draft')
    assert.deepEqual(await usageOf('smp'), usable)
    assert.deepEqual(await usageOf('mts'), notActive)

    await setVersion(MTS_JP, 'structure', 'active')
    await setVersion(SMP_JP, 'structure', 'draft')
    assert.deepEqual(await usageOf('smp'), notActive)
    assert.deepEqual(await usageOf('mts'), usable)
  })

  test('the topics and the CP block both levels', async ({ assert }) => {
    await setVersion(SMP_JP, 'structure', 'active')
    await setVersion(MTS_JP, 'structure', 'active')
    for (const [code, kind] of [
      [CP, 'cp'],
      [TOPICS, 'topics'],
    ]) {
      await setVersion(code, kind, 'draft')
      assert.deepEqual(await usageOf('smp'), notActive, code)
      assert.deepEqual(await usageOf('mts'), notActive, code)
      await setVersion(code, kind, 'active')
      assert.deepEqual(await usageOf('smp'), usable)
      assert.deepEqual(await usageOf('mts'), usable)
    }
  })

  test('a component no profile lists stays required', ({ assert }) => {
    const jp = { own: new Set([SMP_JP]), all: new Set([SMP_JP, MTS_JP]) }
    assert.deepEqual(requiredVersions([MTS_JP, CP, SMP_JP, 'LAIN'], jp), [CP, SMP_JP, 'LAIN'])
  })
})
