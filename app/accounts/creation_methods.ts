/**
 * The ways a school account may be made (D-611, D-681): an email
 * invitation, an invitation link sent through WhatsApp, or a username
 * with an initial password. `accounts.creation_methods` lists the ones
 * a school allows (default all three).
 */
export const ACCOUNT_CREATION_METHODS = [
  'email_invitation',
  'whatsapp_link',
  'username_password',
] as const

export type AccountCreationMethod = (typeof ACCOUNT_CREATION_METHODS)[number]
