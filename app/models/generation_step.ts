import { GenerationStepSchema } from '#database/schema'
import db from '@adonisjs/lucid/services/db'
import { TENANT_CONNECTION } from '#tenancy/database_roles'
import { TenancyAdapter } from '#tenancy/tenancy_adapter'

export type GenerationStepStatus = 'pending' | 'running' | 'succeeded' | 'failed'

/**
 * One step of a generation. Its output is written once, by
 * compare-and-set on `status` (see GenerationRunner). On the tenant
 * connection: a step is visible when its generation is (R2-12).
 */
export default class GenerationStep extends GenerationStepSchema {
  static connection = TENANT_CONNECTION
  static $adapter = new TenancyAdapter(db)

  declare status: GenerationStepStatus
}
