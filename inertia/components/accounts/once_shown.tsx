import { IssuedPasswordPanel } from './issued_password_panel'
import { WhatsAppLinkPanel } from './whatsapp_link_panel'
import type { OnceShownProps } from './types'

/**
 * The once-shown result of making or resetting an account (D-688), at
 * the top of the page that made it: the initial password or the
 * WhatsApp link. Each is keyed by its secret, so a new result opens
 * again after the person closed the last one.
 */
export function OnceShownResults({ issuedPassword, whatsAppLink }: Partial<OnceShownProps>) {
  return (
    <>
      {issuedPassword && (
        <IssuedPasswordPanel key={issuedPassword.password} issued={issuedPassword} />
      )}
      {whatsAppLink && <WhatsAppLinkPanel key={whatsAppLink.url} link={whatsAppLink} />}
    </>
  )
}
