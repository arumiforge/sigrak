import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * WhatsApp invitation links (RS-92, D-611, D-688).
 *
 * - `channel`: `email` (the mailed link, as before) or `whatsapp` (the
 *   operator sends the link from their own WhatsApp). Existing rows are
 *   email invitations.
 * - `email` becomes optional; `whatsapp` holds the invitee's number,
 *   stored as `+628…` like `app/accounts/phone.ts` (`normalizeWhatsApp`).
 * - `name`: the invitee's name as the operator typed it for a WhatsApp
 *   link (prefills the acceptance form and the link message); optional.
 * - The channel's address is present: an email row has an email and no
 *   number; a WhatsApp row has its number until it is accepted. The
 *   number is personal data (UU PDP): it is cleared on acceptance,
 *   cancelling deletes the row, and a WhatsApp invitation never accepted
 *   is deleted `accounts.whatsapp_invitation_retention_days` days
 *   (default 7) after `expires_at` by the daily
 *   `whatsapp-invitations-prune` job (D-688,
 *   app/accounts/invitation_retention.ts).
 * - At most one open row per school, channel address and role: the
 *   single `invitations_open_unique` index is replaced by one partial
 *   unique index per channel.
 *
 * RLS, its policies and `invitation_school_id()` are unchanged.
 */
export default class extends BaseSchema {
  protected tableName = 'invitations'

  async up() {
    this.schema.alterTable(this.tableName, (table) => {
      table.string('channel', 10).notNullable().defaultTo('email')
      table.string('email', 254).nullable().alter()
      table.string('whatsapp', 16).nullable()
      table.string('name', 150).nullable()
      table.check(`channel IN ('email', 'whatsapp')`, [], 'invitations_channel_check')
      table.check(
        `whatsapp IS NULL OR whatsapp ~ '^\\+628[0-9]{8,11}$'`,
        [],
        'invitations_whatsapp_check'
      )
      table.check(
        `(channel = 'email' AND email IS NOT NULL AND whatsapp IS NULL)
          OR (channel = 'whatsapp' AND (whatsapp IS NOT NULL OR accepted_at IS NOT NULL))`,
        [],
        'invitations_channel_address_check'
      )
    })

    this.schema.raw(`DROP INDEX invitations_open_unique`)
    this.schema.raw(
      `CREATE UNIQUE INDEX invitations_open_email_unique ON invitations (school_id, email, role) WHERE accepted_at IS NULL AND channel = 'email'`
    )
    this.schema.raw(
      `CREATE UNIQUE INDEX invitations_open_whatsapp_unique ON invitations (school_id, whatsapp, role) WHERE accepted_at IS NULL AND channel = 'whatsapp'`
    )
  }

  async down() {
    this.schema.raw(`DROP INDEX IF EXISTS invitations_open_whatsapp_unique`)
    this.schema.raw(`DROP INDEX IF EXISTS invitations_open_email_unique`)
    this.schema.raw(`DELETE FROM invitations WHERE channel <> 'email'`)
    this.schema.raw(
      `CREATE UNIQUE INDEX invitations_open_unique ON invitations (school_id, email, role) WHERE accepted_at IS NULL`
    )
    this.schema.alterTable(this.tableName, (table) => {
      table.dropChecks([
        'invitations_channel_check',
        'invitations_whatsapp_check',
        'invitations_channel_address_check',
      ])
      table.dropColumn('name')
      table.dropColumn('whatsapp')
      table.dropColumn('channel')
      table.string('email', 254).notNullable().alter()
    })
  }
}
