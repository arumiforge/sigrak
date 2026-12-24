import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { router, usePage } from '@inertiajs/react'
import { Toaster } from '~/components/ui/sonner'
import { clearFlashUndo, takeFlashUndo } from '~/components/patterns/undo'
import { createFlashTracker } from '~/lib/flash_visit'
import { useT } from '~/lib/i18n'
import { undoMs } from '~/lib/preferences'

const flashId = (count: number) => `flash-${count}`

/**
 * Shows the server's flash messages as toasts (docs/fondasi/feedback.md
 * tier 1). A success that was started with postWithUndo carries an
 * "Urungkan" button. The toaster is rendered on page load, so screen
 * readers hear the polite live region.
 *
 * Each flash shows once for the visit that brought it and closes when the
 * next real visit starts; deferred props, partial reloads, polling and
 * prefetches neither close it nor show it again (lib/flash_visit.ts).
 *
 * Every flash gets its own toast id: one that reused the id of a toast
 * still playing its exit animation would leave the screen with it, so a
 * second save answered at once would show nothing.
 */
export default function FlashToasts() {
  const t = useT()
  const { flash } = usePage()
  const undoLabel = t('common.actions.undo')
  const [tracker] = useState(createFlashTracker)
  const count = useRef(0)

  useEffect(() => {
    return router.on('start', (event) => {
      if (tracker.visitStarted(event.detail.visit)) toast.dismiss(flashId(count.current))
    })
  }, [tracker])

  useEffect(() => {
    const next = tracker.take(flash)
    if (!next) return
    count.current += 1
    const id = flashId(count.current)
    if (next.error) {
      clearFlashUndo()
      toast.error(next.error, { id })
    }
    if (next.success) {
      const undo = takeFlashUndo()
      toast.success(next.success, {
        id,
        ...(undo
          ? {
              duration: undoMs(),
              action: { label: undoLabel, onClick: undo.run },
            }
          : {}),
      })
    }
  }, [flash, tracker, undoLabel])

  return <Toaster />
}
