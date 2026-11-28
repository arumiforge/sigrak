import { AiUsageLogSchema } from '#database/schema'
import db from '@adonisjs/lucid/services/db'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'

/**
 * One AI attempt: who, which key (never the key itself), which step,
 * outcome, tokens and latency. No prompt or response text.
 *
 * On the tenant connection, so row-level security filters every query
 * (a school's rows, or the user's own rows without a school). Writes
 * and reads run inside tenantTransaction() (R2-12).
 */
export default class AiUsageLog extends AiUsageLogSchema {
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)
}
