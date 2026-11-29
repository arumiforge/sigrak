import { test } from '@japa/runner'

type Visit = {
  only: string[]
  except: string[]
  reset?: string[]
  async: boolean
  prefetch: boolean
  deferredProps?: boolean
}
type Flash = { success?: string; error?: string }

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const modulePath = '../../inertia/lib/flash_visit.ts'
const { visitClearsFlash, createFlashTracker } = (await import(modulePath)) as {
  visitClearsFlash: (visit: Visit) => boolean
  createFlashTracker: () => {
    visitStarted: (visit: Visit) => boolean
    take: (flash: Flash) => Flash | null
  }
}

const pageVisit: Visit = { only: [], except: [], async: false, prefetch: false }
/** The reload Inertia starts for a deferred group (router.loadDeferredProps). */
const deferredVisit: Visit = { ...pageVisit, only: ['entries'], async: true, deferredProps: true }

test.group('Flash toast | which visits close it', () => {
  test('a real page visit closes the flash toast', ({ assert }) => {
    assert.isTrue(visitClearsFlash(pageVisit))
  })

  test('a deferred props reload keeps it', ({ assert }) => {
    assert.isFalse(
      visitClearsFlash({ ...pageVisit, only: ['entries', 'hidden'], deferredProps: true })
    )
  })

  test('partial reloads keep it', ({ assert }) => {
    assert.isFalse(visitClearsFlash({ ...pageVisit, only: ['entries'] }))
    assert.isFalse(visitClearsFlash({ ...pageVisit, except: ['frame'] }))
    assert.isFalse(visitClearsFlash({ ...pageVisit, reset: ['entries'] }))
  })

  test('async reloads and prefetches keep it', ({ assert }) => {
    assert.isFalse(visitClearsFlash({ ...pageVisit, async: true }))
    assert.isFalse(visitClearsFlash({ ...pageVisit, prefetch: true }))
  })
})

test.group('Flash toast | shown once per visit', () => {
  test('a save on a page with deferred props shows its toast once', ({ assert }) => {
    const tracker = createFlashTracker()
    const saved = { success: 'Acara ditambahkan ke kalender sekolah.' }

    assert.isTrue(tracker.visitStarted(pageVisit))
    assert.deepEqual(tracker.take(saved), saved)

    // Each deferred group: the reload starts, then Inertia hands the page
    // a copy of the same flash. The toast neither closes nor comes back
    // (the user may have closed it, or it may have timed out already).
    for (const group of ['entries', 'hidden', 'effective']) {
      assert.isFalse(tracker.visitStarted({ ...deferredVisit, only: [group] }))
      assert.isNull(tracker.take({ ...saved }))
    }
  })

  test('polling and prefetching never show the flash again', ({ assert }) => {
    const tracker = createFlashTracker()
    const saved = { success: 'Tersimpan.' }
    assert.deepEqual(tracker.take(saved), saved)

    assert.isFalse(tracker.visitStarted({ ...pageVisit, only: ['draft'], async: true }))
    assert.isNull(tracker.take({ ...saved }))
    assert.isFalse(tracker.visitStarted({ ...pageVisit, prefetch: true }))
    assert.isNull(tracker.take({ ...saved }))
  })

  test('the same message after a second save shows again', ({ assert }) => {
    const tracker = createFlashTracker()
    const saved = { success: 'Tersimpan.' }
    assert.deepEqual(tracker.take(saved), saved)

    assert.isTrue(tracker.visitStarted(pageVisit))
    assert.deepEqual(tracker.take({ ...saved }), saved)
  })

  test('a different message on the same visit shows, an empty flash does not', ({ assert }) => {
    const tracker = createFlashTracker()
    assert.isNull(tracker.take({}))
    assert.deepEqual(tracker.take({ success: 'Tersimpan.' }), { success: 'Tersimpan.' })
    assert.deepEqual(tracker.take({ error: 'Belum tersimpan.' }), { error: 'Belum tersimpan.' })
    assert.isNull(tracker.take({ error: 'Belum tersimpan.' }))
  })
})
