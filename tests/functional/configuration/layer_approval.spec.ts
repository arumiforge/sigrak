import { test } from '@japa/runner'
import testUtils from '@adonisjs/core/services/test_utils'
import i18nManager from '@adonisjs/i18n/services/main'
import db from '@adonisjs/lucid/services/db'
import { consoleRequests, decideAsOwner, withdraw } from '#configuration/changes'
import { settings } from '#configuration/settings'
import { AreaProposals } from '#layers/proposals'
import type StaffUser from '#models/staff_user'
import { createStaff, currentCode } from '#tests/helpers'
import { YEAR, layerFixtures, publishedCatalog } from '#tests/layers'
import { region } from '#tests/regions'
import { freshOwnerCode, staffChangesApplyDirectly } from '#tests/settings'

/**
 * Layer proposals through Pemilik (RS-73 part d, configuration-model.md
 * §7.1): with the approval switch on, an area approval is not the last
 * word; the proposal waits as `pending_owner` with one `layer` request
 * in Persetujuan, and Pemilik's decision publishes, rejects or (when a
 * rule no longer holds) returns it.
 */

const KECAMATAN_AGREEMENT = {
  kind: 'local_agreement',
  name: 'Kesepakatan KKKS Jati 2026/2027',
  line: 'all',
  levels: ['sd', 'mi'],
  applies_from_school_year: YEAR,
}

async function proposal(publicId: string) {
  return db.connection('owner').from('layer_proposals').where('public_id', publicId).firstOrFail()
}

async function proposalStatus(publicId: string) {
  const row = await proposal(publicId)
  return row.status as string
}

async function layerRequests() {
  return db
    .connection('owner')
    .from('setting_change_requests')
    .where('origin', 'layer')
    .orderBy('id')
}

async function packages() {
  return db
    .connection('owner')
    .from('layer_packages')
    .where({ domain: 'extracurricular', layer: 'district' })
}

async function sendAgreement(proposer: StaffUser, name = KECAMATAN_AGREEMENT.name) {
  const jati = await region('33.19.03')
  return AreaProposals.propose(proposer, {
    domain: 'extracurricular',
    regionId: jati.id,
    action: 'create_package',
    payload: { ...KECAMATAN_AGREEMENT, name },
    evidence: { document_title: 'Notulen rapat KKKS Jati 3 Juli 2026' },
  })
}

async function cast() {
  await layerFixtures()
  await publishedCatalog()
  return {
    owner: await createStaff(['owner']),
    proposer: await createStaff(['support']),
    approver: await createStaff(['admin']),
  }
}

test.group('Configuration | layer proposals through the Pemilik (§7.1)', (group) => {
  group.each.setup(async () => {
    settings.clearCache()
    return testUtils.db('owner').truncate()
  })

  test('the area approval waits for the Pemilik, who publishes it', async ({ assert }) => {
    const { owner, proposer, approver } = await cast()
    const id = await sendAgreement(proposer)

    const approved = await AreaProposals.approve(approver, id, { evidenceChecked: true })
    assert.isTrue(approved.pendingOwner)
    assert.isNull(approved.packageId)
    assert.equal(approved.impact.schools, 2)
    assert.lengthOf(await packages(), 0)

    const waiting = await proposal(id)
    assert.equal(waiting.status, 'pending_owner')
    assert.equal(Number(waiting.decided_by_staff_id), approver.id)
    const [request] = await layerRequests()
    assert.equal(request.status, 'pending_owner')
    assert.equal(Number(request.layer_proposal_id), Number(waiting.id))
    assert.equal(Number(request.proposed_by_staff_id), proposer.id)
    assert.equal(request.summary.schools, 2)

    // Persetujuan lists it for the Pemilik with the proposal's details.
    const listed = await consoleRequests(owner)
    assert.lengthOf(listed.waiting, 1)
    assert.equal(listed.waiting[0].layer?.publicId, id)
    assert.equal(listed.waiting[0].layer?.proposalStatus, 'pending_owner')

    // A layer request is decided, not withdrawn, through the setting flow.
    await assert.rejects(() => withdraw({ kind: 'staff', staff: proposer }, request.id))
    // Only the Pemilik decides.
    await assert.rejects(() =>
      decideAsOwner(approver, [request.id], { approve: true, code: currentCode(approver) })
    )

    const [decided] = await decideAsOwner(owner, [request.id], {
      approve: true,
      code: currentCode(owner),
    })
    assert.equal(decided.status, 'applied')
    const done = await proposal(id)
    assert.equal(done.status, 'approved')
    assert.isNotNull(done.package_id)
    assert.equal(Number(done.decided_by_staff_id), approver.id)
    const [after] = await layerRequests()
    assert.equal(after.status, 'applied')
    assert.equal(Number(after.owner_decided_by), owner.id)
    assert.isNotNull(after.applied_at)
    const [pkg] = await packages()
    assert.equal(Number(pkg.id), Number(done.package_id))
    assert.equal(pkg.status, 'active')
    assert.equal(pkg.name, KECAMATAN_AGREEMENT.name)
  })

  test('the Pemilik rejects without a code; the proposal ends rejected', async ({ assert }) => {
    const { owner, proposer, approver } = await cast()
    const id = await sendAgreement(proposer)
    await AreaProposals.approve(approver, id, { evidenceChecked: true })
    const [request] = await layerRequests()

    const [decided] = await decideAsOwner(owner, [request.id], {
      approve: false,
      note: 'Belum ada dasar',
    })
    assert.equal(decided.status, 'rejected')
    assert.equal(await proposalStatus(id), 'rejected')
    const [after] = await layerRequests()
    assert.equal(after.status, 'rejected')
    assert.equal(after.decision_note, 'Belum ada dasar')
    assert.lengthOf(await packages(), 0)
  })

  test('a rule that no longer holds fails the request and returns the proposal', async ({
    assert,
  }) => {
    const { owner, proposer, approver } = await cast()
    // One package, approved on the server, with two proposals adding the same item.
    const createId = await sendAgreement(proposer)
    const { packageId } = await AreaProposals.approve(approver, createId, {
      evidenceChecked: true,
      fromServer: true,
    })
    const pkg = await db.connection('owner').from('layer_packages').where('id', packageId!).first()
    const jati = await region('33.19.03')
    const add = () =>
      AreaProposals.propose(proposer, {
        domain: 'extracurricular',
        regionId: jati.id,
        action: 'add',
        packagePublicId: pkg.public_id,
        payload: { item: { label: 'Kentongan', category: 'arts_culture' } },
      })
    const first = await add()
    const second = await add()
    await AreaProposals.approve(approver, first, { evidenceChecked: false })
    await AreaProposals.approve(approver, second, { evidenceChecked: false })
    const requests = await layerRequests()
    assert.lengthOf(requests, 2)

    const results = await decideAsOwner(
      owner,
      requests.map((row) => row.id),
      { approve: true, code: currentCode(owner) }
    )
    assert.deepEqual(
      results.map((result) => result.status),
      ['applied', 'failed']
    )
    assert.equal(await proposalStatus(first), 'approved')
    const returned = await proposal(second)
    assert.equal(returned.status, 'returned')
    const after = await layerRequests()
    assert.equal(after[1].status, 'failed')
    // The rule's message in Indonesian, never its key, on the request and the returned proposal.
    const note = i18nManager.locale('id').t('layers.errors.duplicate', { label: 'Kentongan' })
    assert.notMatch(note, /^layers\./)
    assert.equal(after[1].decision_note, note)
    assert.equal(returned.decision_note, note)
    const items = await db
      .connection('owner')
      .from('catalog_items')
      .where('package_id', packageId!)
      .whereNot('status', 'retired')
    assert.lengthOf(items, 1)

    // The returned proposal is the proposer's again; sent as it is, the same rule refuses it.
    await assert.rejects(() => AreaProposals.resubmit(proposer, second), /duplicate/)
    assert.equal(await proposalStatus(second), 'returned')
  })

  test('the proposer withdraws while the Pemilik decides; the request closes', async ({
    assert,
  }) => {
    const { owner, proposer, approver } = await cast()
    const id = await sendAgreement(proposer)
    await AreaProposals.approve(approver, id, { evidenceChecked: true })
    // Only the proposer withdraws.
    await assert.rejects(() => AreaProposals.withdraw(approver, id))
    await AreaProposals.withdraw(proposer, id)

    assert.equal(await proposalStatus(id), 'withdrawn')
    const [request] = await layerRequests()
    assert.equal(request.status, 'withdrawn')
    const [decided] = await decideAsOwner(owner, [request.id], {
      approve: true,
      code: await freshOwnerCode(owner),
    })
    assert.equal(decided.status, 'skipped')
    assert.lengthOf(await packages(), 0)
  })

  test('with the switch off the area approval publishes at once', async ({ assert }) => {
    await staffChangesApplyDirectly()
    const { proposer, approver } = await cast()
    const id = await sendAgreement(proposer)
    const approved = await AreaProposals.approve(approver, id, { evidenceChecked: true })
    assert.isFalse(approved.pendingOwner)
    assert.isNotNull(approved.packageId)
    assert.equal(await proposalStatus(id), 'approved')
    assert.lengthOf(await layerRequests(), 0)
    assert.lengthOf(await packages(), 1)
  })
})
