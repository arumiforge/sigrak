import type { CSSProperties } from 'react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'
import { Icon } from '~/components/icon'
import { useIsDesktop } from '~/lib/media'
import { LoaderSmall } from '~/components/ui/loader'
import { usePreferences } from '~/lib/preferences'

/**
 * shadcn/studio Pro toaster (`radix`, D-494) on the SIGRAK tokens. Studio
 * ships no toaster file of its own; its variants
 * (`components/sonner/sonner-NN.tsx`) restyle the shadcn radix Sonner
 * through its CSS variables. Kept from them: the soft status toast
 * (sonner-09 … -12), mapped to the status tints so `richColors` on a
 * toast (`toast.error(text, { richColors: true })`) gives a tinted
 * background with status text, never colour alone (the icon stays).
 * The solid and outline status toasts stay out.
 *
 * Placement per docs/fondasi/feedback.md: bottom-right on desktop,
 * top-centre on phones (clear of the bottom navigation); how many show
 * at once and how long they stay come from the settings
 * (`feedback.visible_toasts`, `feedback.toast_seconds`); a close button
 * inside the toast. The theme follows the *Tema* choice. Neutral by
 * default, the status shown as an icon in the status colour.
 */
const Toaster = (props: ToasterProps) => {
  const wide = useIsDesktop()
  const preferences = usePreferences()

  return (
    <Sonner
      theme={preferences.theme === 'device' ? 'system' : preferences.theme}
      className="toaster group"
      position={wide ? 'bottom-right' : 'top-center'}
      visibleToasts={preferences.visibleToasts}
      closeButton
      duration={preferences.toastSeconds * 1000}
      icons={{
        success: <Icon name="success" size={18} className="text-success" />,
        info: <Icon name="info" size={18} className="text-info" />,
        warning: <Icon name="warning" size={18} className="text-warning" />,
        error: <Icon name="error" size={18} className="text-destructive" />,
        loading: <LoaderSmall size={18} className="text-muted-foreground" />,
        close: <Icon name="close" size={16} />,
      }}
      toastOptions={{
        classNames: {
          toast: 'font-sans text-sm shadow-lg !pr-12',
          title: '!font-semibold',
          description: '!text-muted-foreground',
          actionButton:
            '!min-h-9 !rounded-md !bg-accent !px-3 !text-sm !font-semibold !text-primary hover:!bg-primary hover:!text-primary-foreground',
          cancelButton:
            '!min-h-9 !rounded-md !bg-transparent !px-3 !text-sm !font-semibold !text-foreground hover:!bg-muted',
          closeButton:
            '!top-1/2 !size-9 !rounded-md !border-0 !bg-transparent !text-muted-foreground hover:!bg-muted hover:!text-foreground',
        },
      }}
      style={
        {
          '--normal-bg': 'var(--card)',
          '--normal-text': 'var(--foreground)',
          '--normal-border': 'var(--border)',
          '--border-radius': 'var(--radius)',
          '--width': '380px',
          // Close button inside the toast, on the right, centred.
          '--toast-close-button-start': 'unset',
          '--toast-close-button-end': '0.375rem',
          '--toast-close-button-transform': 'translateY(-50%)',
          // Studio soft status toasts (richColors) on the status tints.
          '--success-bg': 'var(--success-soft)',
          '--success-text': 'var(--success)',
          '--success-border': 'color-mix(in oklab, var(--success) 35%, var(--card))',
          '--info-bg': 'var(--info-soft)',
          '--info-text': 'var(--info)',
          '--info-border': 'color-mix(in oklab, var(--info) 35%, var(--card))',
          '--warning-bg': 'var(--warning-soft)',
          '--warning-text': 'var(--warning)',
          '--warning-border': 'color-mix(in oklab, var(--warning) 35%, var(--card))',
          '--error-bg': 'var(--destructive-soft)',
          '--error-text': 'var(--destructive)',
          '--error-border': 'color-mix(in oklab, var(--destructive) 35%, var(--card))',
        } as CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
