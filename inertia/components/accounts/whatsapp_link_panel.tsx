import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Icon } from '~/components/icon'
import { IconBox } from '~/components/patterns/icon_box'
import { Button } from '~/components/ui/button'
import { useT } from '~/lib/i18n'
import { variants } from '~/lib/motion'
import { CopyButton } from './copy_button'
import type { WhatsAppLink } from './types'

/**
 * A WhatsApp invitation or set-password link (D-681), shown once: "Buka
 * WhatsApp" opens `wa.me` with the prefilled message in the person's own
 * WhatsApp (a new tab); "Salin tautan" and "Salin pesan" are the
 * fallback when WhatsApp does not open (a laptop without WhatsApp
 * Desktop, a blocked pop-up). Takes focus when it appears. Give it
 * `key={link.url}` so a new link opens again after "Selesai".
 */
export function WhatsAppLinkPanel({ link }: { link: WhatsAppLink }) {
  const t = useT()
  const ref = useRef<HTMLElement>(null)
  const [open, setOpen] = useState(true)

  useEffect(() => {
    ref.current?.scrollIntoView({ block: 'start' })
    ref.current?.focus({ preventScroll: true })
  }, [])

  if (!open) return null

  const invitation = link.purpose === 'invitation'

  return (
    <motion.section
      ref={ref}
      tabIndex={-1}
      aria-labelledby="whatsapp-link-title"
      variants={variants.fadeUp}
      initial="hidden"
      animate="visible"
      className="mb-4 scroll-mt-24 rounded-2xl border border-primary/40 bg-card p-4 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5"
      data-testid="whatsapp-link"
    >
      <div className="flex items-start gap-3">
        <IconBox icon="whatsapp" tone="success" />
        <div className="min-w-0 flex-1">
          <h2 id="whatsapp-link-title" className="text-lg font-bold text-balance">
            {t(
              invitation
                ? 'accounts.whatsapp_panel.title_invitation'
                : 'accounts.whatsapp_panel.title_password',
              { name: link.name }
            )}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('accounts.whatsapp_panel.intro')}</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 lg:grid-cols-[3fr_2fr]">
        <figure className="min-w-0">
          <figcaption className="text-xs text-muted-foreground">
            {t('accounts.whatsapp_panel.message_label')}
          </figcaption>
          <blockquote className="mt-1 max-h-56 overflow-auto rounded-xl rounded-tl-sm border bg-success-soft/50 p-3 text-sm whitespace-pre-wrap wrap-anywhere">
            {link.message}
          </blockquote>
        </figure>
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{t('accounts.whatsapp_panel.link_label')}</p>
          <p
            className="mt-1 rounded-xl border bg-muted/40 p-3 font-mono text-sm break-all select-all"
            data-testid="whatsapp-link-url"
          >
            {link.url}
          </p>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-1.5 text-sm font-medium">
        <Icon name="warning" size={16} className="mt-0.5 shrink-0 text-warning" />
        <span>
          {t(
            invitation
              ? 'accounts.whatsapp_panel.once_invitation'
              : 'accounts.whatsapp_panel.once_password'
          )}
        </span>
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Button asChild>
          <a href={link.waUrl} target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" />
            {t('accounts.whatsapp_panel.open')}
            <span className="sr-only"> {t('accounts.whatsapp_panel.new_tab')}</span>
          </a>
        </Button>
        <CopyButton text={link.url} label={t('accounts.whatsapp_panel.copy_link')} />
        <CopyButton text={link.message} label={t('accounts.whatsapp_panel.copy_message')} />
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
          {t('accounts.issued.done')}
        </Button>
      </div>
    </motion.section>
  )
}
