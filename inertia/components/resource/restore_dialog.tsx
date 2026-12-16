import { useState } from 'react'
import { router } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { ResponsiveDialog } from '~/components/patterns/responsive_dialog'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'

/**
 * The tier 4 dialog before "Pulihkan" (admin-panel.md §10, §18, D-590):
 * it names the value or version and the target, says that the values go
 * to the Ringkasan perubahan first, and keeps the focus on "Batal", so
 * Enter or a quick tap never restores by accident. Confirming posts the
 * existing RS-73 restore route, which opens the Ringkasan (Pemilik
 * applies with TOTP, others send an usulan); nothing changes before.
 * A refusal comes back as the server's flash message.
 */
export function RestoreDialog({
  open,
  onOpenChange,
  href,
  title,
  confirmLabel,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The restore route (`POST`); the dialog never builds one. */
  href: string
  title: string
  confirmLabel: string
}) {
  const t = useT()
  const [processing, setProcessing] = useState(false)
  return (
    <ResponsiveDialog
      open={open}
      onOpenChange={(next) => !processing && onOpenChange(next)}
      title={title}
      description={t('console_resource.restore.body')}
      role="alertdialog"
      footer={
        <>
          {/* The safe choice has the focus (tier 4). */}
          <Button
            autoFocus
            variant="outline"
            onClick={() => onOpenChange(false)}
            data-testid="restore-cancel"
          >
            {t('common.actions.cancel')}
          </Button>
          <Button
            disabled={processing}
            data-testid="restore-confirm"
            onClick={() =>
              router.post(
                href,
                {},
                {
                  onStart: () => setProcessing(true),
                  onFinish: () => {
                    setProcessing(false)
                    onOpenChange(false)
                  },
                }
              )
            }
          >
            <Icon name="undo" />
            {confirmLabel}
          </Button>
        </>
      }
    />
  )
}
