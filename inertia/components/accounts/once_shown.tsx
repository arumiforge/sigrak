import { useEffect, useState } from 'react'
import { router } from '@inertiajs/react'
import { IssuedPasswordPanel } from './issued_password_panel'
import { WhatsAppLinkPanel } from './whatsapp_link_panel'
import { scrubOnceShownFromHistory } from './once_shown_history'
import type { IssuedPassword, OnceShownProps, WhatsAppLink } from './types'

/**
 * The once-shown result of making or resetting an account (D-688), at
 * the top of the page that made it: the initial password or the
 * WhatsApp link. The values move into component state at once and the
 * history entry is replaced with both props nulled
 * (once_shown_history.ts), so Back, Forward or a reload never show
 * them again; the open panel stays until "Selesai". Each panel is
 * keyed by its secret, so a new result opens again after the person
 * closed the last one.
 */
export function OnceShownResults({ issuedPassword, whatsAppLink }: Partial<OnceShownProps>) {
  const [issued, setIssued] = useState<IssuedPassword | null>(issuedPassword ?? null)
  const [link, setLink] = useState<WhatsAppLink | null>(whatsAppLink ?? null)

  // A new result from the server replaces the one held; the nulled
  // props after the history replace keep it.
  if (issuedPassword && issuedPassword !== issued) setIssued(issuedPassword)
  if (whatsAppLink && whatsAppLink !== link) setLink(whatsAppLink)

  useEffect(() => {
    if (issuedPassword || whatsAppLink) scrubOnceShownFromHistory(router)
  }, [issuedPassword, whatsAppLink])

  return (
    <>
      {issued && <IssuedPasswordPanel key={issued.password} issued={issued} />}
      {link && <WhatsAppLinkPanel key={link.url} link={link} />}
    </>
  )
}
