import { TableViewSchema } from '#database/schema'
import db from '@adonisjs/lucid/services/db'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'

/**
 * A saved view of the shared data table (UX-05) for a school user (per
 * school) or a staff member; app/table_views/table_views.ts reads and
 * writes them. On the tenant connection, since the table has row-level
 * security: a school user reaches only their own views of the school
 * the transaction runs as.
 */
export default class TableView extends TableViewSchema {
  static table = 'table_views'
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)
}
