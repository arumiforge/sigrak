/**
 * Props the account pages share (D-686): the ways a school allows to
 * make an account, and what a page shows once after making or resetting
 * one (app/accounts/once_shown.ts). Both once-shown props travel in the
 * session flash, so a reload no longer has them.
 */

export const CREATION_METHODS = ['email_invitation', 'whatsapp_link', 'username_password'] as const
export type CreationMethod = (typeof CREATION_METHODS)[number]

export type SchoolRole = 'principal' | 'operator' | 'teacher'

/** A new initial password, shown once (`purpose` says whether the account is new or reset). */
export type IssuedPassword = {
  name: string
  username: string | null
  email: string | null
  password: string
  loginUrl: string
  purpose: 'created' | 'reset'
}

/** A WhatsApp invitation or set-password link with its prefilled message, shown once. */
export type WhatsAppLink = {
  url: string
  message: string
  waUrl: string
  name: string
  purpose: 'invitation' | 'password'
}

export type OnceShownProps = {
  issuedPassword: IssuedPassword | null
  whatsAppLink: WhatsAppLink | null
}

export type InvitationChannel = 'email' | 'whatsapp'
