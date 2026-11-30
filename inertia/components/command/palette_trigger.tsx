import { Icon } from '~/components/icon'
import { Shortcut } from '~/components/ui/kbd'
import { Hint } from '~/components/ui/tooltip'
import { openPalette, useCommandLayer } from '~/lib/command_ui'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/**
 * The header's way into the command palette (UX-04). From 640 px a
 * button shaped like a search field, "Cari atau buka…" with the `Mod+K`
 * hint; on phones a 44 px icon button named "Cari" with a tooltip. Both
 * are rendered and CSS picks one, so nothing shifts after load;
 * `className` styles the laptop button (its width in the header).
 */
export function PaletteTrigger({ className }: { className?: string }) {
  const t = useT()
  const { open } = useCommandLayer()
  const expanded = open === 'palette'

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={() => openPalette()}
        className={cn(
          'hidden h-10 w-full max-w-72 min-w-48 items-center gap-2 rounded-lg border border-input/60 bg-card px-3 text-sm text-muted-foreground shadow-xs transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring sm:flex',
          className
        )}
      >
        <Icon name="search" size={18} />
        <span className="flex-1 truncate text-left">{t('palette.trigger.label')}</span>
        <Shortcut keys="Mod+K" />
      </button>
      <Hint label={t('palette.trigger.icon_label')}>
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={expanded}
          aria-label={t('palette.trigger.icon_label')}
          onClick={() => openPalette()}
          className={cn(
            'inline-flex size-11 items-center justify-center rounded-md text-foreground transition-colors outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring sm:hidden'
          )}
        >
          <Icon name="search" />
        </button>
      </Hint>
    </>
  )
}
