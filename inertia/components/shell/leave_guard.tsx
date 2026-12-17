import { useEffect, useRef, useState } from 'react'
import { router } from '@inertiajs/react'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { hasUnsavedEdits, visitLeavesPage, type LeavingVisit } from '~/lib/unsaved_edits'

/**
 * Asks before a page with unsaved edits is left (admin-panel.md §7,
 * tier 4): any editor that calls `useUnsavedEdits(true)` is covered,
 * in the console and in the app. A link or menu visit to another page
 * stops at "Perubahan belum disimpan" with the focus on "Tetap di
 * sini"; closing or reloading the tab gets the browser's own question.
 * Mounted once in each shell.
 *
 * Not covered, by choice: the browser's Back and Forward buttons. Inertia
 * restores history entries on `popstate` without a `before` event, and a
 * popstate cannot be cancelled without rewriting history, so those leave
 * without asking (the guide says so).
 */
export function LeaveGuard() {
  const t = useT()
  const [target, setTarget] = useState<string | null>(null)
  /** Set while the person chose to leave, so the repeated visit passes. */
  const passing = useRef(false)

  useEffect(
    () =>
      router.on('before', (event) => {
        if (passing.current) return
        const visit = event.detail.visit as unknown as LeavingVisit
        if (!hasUnsavedEdits() || !visitLeavesPage(visit, window.location.pathname)) return
        setTarget(visit.url.href)
        return false
      }),
    []
  )

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasUnsavedEdits()) return
      event.preventDefault()
      // Older browsers ask only when a value is set.
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  const leave = () => {
    const href = target
    setTarget(null)
    if (!href) return
    passing.current = true
    router.visit(href, {
      onFinish: () => {
        passing.current = false
      },
    })
  }

  return (
    <ResponsiveDialog
      open={target !== null}
      onOpenChange={(next) => !next && setTarget(null)}
      role="alertdialog"
      title={t('nav.leave.title')}
      description={t('nav.leave.description')}
      footer={
        <>
          <Button variant="outline" onClick={leave} data-testid="leave-page">
            {t('nav.leave.leave')}
          </Button>
          {/* Enter or a quick tap keeps the edits: the safe choice has the focus. */}
          <Button autoFocus onClick={() => setTarget(null)} data-testid="stay-on-page">
            {t('nav.leave.stay')}
          </Button>
        </>
      }
    />
  )
}
