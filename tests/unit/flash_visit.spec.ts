import { test } from '@japa/runner'

/**
 * inertia/ is a separate composite TypeScript project, so the backend
 * typecheck cannot import its source statically; load it at run time.
 */
const modulePath = '../../inertia/lib/flash_visit.ts'
const { visitClearsFlash } = (await import(modulePath)) as {
  visitClearsFlash: (visit: {
    only: string[]
    except: string[]
    async: boolean
    prefetch: boolean
    deferredProps?: boolean
  }) => boolean
}

const pageVisit = { only: [], except: [], async: false, prefetch: false }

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
  })

  test('async reloads and prefetches keep it', ({ assert }) => {
    assert.isFalse(visitClearsFlash({ ...pageVisit, async: true }))
    assert.isFalse(visitClearsFlash({ ...pageVisit, prefetch: true }))
  })
})
