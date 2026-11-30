import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * WhatsApp on early-access invitations (D-504, RS-36):
 * `early_access_invitations.whatsapp`, stored as `+628…` like
 * `early_access_applications.whatsapp` (docs/fondasi/web-baseline.md §5).
 * Staff may give the invitee's number when making the link; the invitee
 * gives their own number when using it, which replaces it. Cleared by
 * the `early-access-prune` job (app/early_access/retention.ts).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('early_access_invitations', (table) => {
      table.string('whatsapp', 16).nullable()
      table.check(
        `whatsapp IS NULL OR whatsapp ~ '^\\+628[0-9]{8,11}$'`,
        [],
        'early_access_invitations_whatsapp_check'
      )
    })
  }

  async down() {
    this.schema.alterTable('early_access_invitations', (table) => {
      table.dropChecks(['early_access_invitations_whatsapp_check'])
      table.dropColumn('whatsapp')
    })
  }
}
