import type { CSSProperties } from 'react'
import { Toaster as Sonner, type ToasterProps } from 'sonner'
import { Icon } from '~/components/icon'
import { useIsDesktop } from '~/lib/media'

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
 * top-centre on phones (clear of the bottom navigation); at most 3; a
 * close button inside the toast; at least 5 s. Neutral by default, the
 * status shown as an icon in the status colour.
 */
const Toaster = (props: ToasterProps) => {
  const wide = useIsDesktop()

  return (
    <Sonner
      theme="system"
      className="toaster group"
      position={wide ? 'bottom-right' : 'top-center'}
      visibleToasts={3}
      closeButton
      duration={6000}
      icons={{
        success: <Icon name="success" size={18} className="text-ok" />,
        info: <Icon name="info" size={18} className="text-info" />,
        warning: <Icon name="warning" size={18} className="text-warn" />,
        error: <Icon name="error" size={18} className="text-danger" />,
        loading: <Icon name="loading" size={18} className="text-muted" />,
        close: <Icon name="close" size={16} />,
      }}
      toastOptions={{
        classNames: {
          toast: 'font-sans text-sm shadow-float !pr-12',
          title: '!font-semibold',
          description: '!text-muted',
          actionButton:
            '!min-h-9 !rounded-md !bg-brand-tint !px-3 !text-sm !font-semibold !text-brand-strong hover:!bg-brand hover:!text-on-brand',
          cancelButton:
            '!min-h-9 !rounded-md !bg-transparent !px-3 !text-sm !font-semibold !text-text hover:!bg-surface-hover',
          closeButton:
            '!top-1/2 !size-9 !rounded-md !border-0 !bg-transparent !text-muted hover:!bg-surface-hover hover:!text-text',
        },
      }}
      style={
        {
          '--normal-bg': 'var(--surface)',
          '--normal-text': 'var(--text)',
          '--normal-border': 'var(--border-line)',
          '--border-radius': 'var(--radius-card)',
          '--width': '380px',
          // Close button inside the toast, on the right, centred.
          '--toast-close-button-start': 'unset',
          '--toast-close-button-end': '0.375rem',
          '--toast-close-button-transform': 'translateY(-50%)',
          // Studio soft status toasts (richColors) on the status tints.
          '--success-bg': 'var(--ok-tint)',
          '--success-text': 'var(--ok)',
          '--success-border': 'color-mix(in oklab, var(--ok) 35%, var(--surface))',
          '--info-bg': 'var(--info-tint)',
          '--info-text': 'var(--info)',
          '--info-border': 'color-mix(in oklab, var(--info) 35%, var(--surface))',
          '--warning-bg': 'var(--warn-tint)',
          '--warning-text': 'var(--warn)',
          '--warning-border': 'color-mix(in oklab, var(--warn) 35%, var(--surface))',
          '--error-bg': 'var(--danger-tint)',
          '--error-text': 'var(--danger)',
          '--error-border': 'color-mix(in oklab, var(--danger) 35%, var(--surface))',
        } as CSSProperties
      }
      {...props}
    />
  )
}

export { Toaster }
