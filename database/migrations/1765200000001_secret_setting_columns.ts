import { BaseSchema } from '@adonisjs/lucid/schema'
import {
  copyLegacyIntegrationsLogged,
  legacyTablesReadOnly,
  legacyTablesReadOnlyDown,
  secretColumnGrants,
  secretColumnGrantsDown,
} from '#configuration/legacy_integrations'

/**
 * Integrations and AI models into settings (RS-73 part c; configuration-
 * model §3.1, §17). Only the staff role reads the encrypted columns;
 * the old tables become read-only (dropped in part f) and their values
 * are copied in, secrets re-encrypted per setting. Needs APP_KEY.
 */
export default class extends BaseSchema {
  // Column grants are a snapshot: a later column on setting_values or setting_change_items
  // needs its own GRANT SELECT (<column>) ON <table> TO sigrak_app, sigrak_staff_readonly.
  async up() {
    for (const sql of [...secretColumnGrants(), ...legacyTablesReadOnly()]) {
      this.schema.raw(sql)
    }
    this.defer(async (db) => {
      await copyLegacyIntegrationsLogged(db)
    })
  }

  async down() {
    for (const sql of [...secretColumnGrantsDown(), ...legacyTablesReadOnlyDown()]) {
      this.schema.raw(sql)
    }
  }
}
