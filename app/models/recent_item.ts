import { RecentItemSchema } from '#database/schema'
import db from '@adonisjs/lucid/services/db'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'

/**
 * One row of Terakhir dibuka in the command palette (UX-04, D-505) for
 * a school user (per school) or a staff member; app/palette/
 * recent_items.ts reads and writes them. On the tenant connection,
 * since the table has row-level security: a school user reaches only
 * their own rows of the school the transaction runs as.
 */
export default class RecentItem extends RecentItemSchema {
  static table = 'recent_items'
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)

  declare kind: 'page' | 'record'
}
