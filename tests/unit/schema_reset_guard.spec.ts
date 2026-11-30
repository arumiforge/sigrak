import { test } from '@japa/runner'
import { schemaResetRefusal } from '#database/schema_reset'

/**
 * The guard of `db:reset` / `pnpm db:fresh` (RS-38): only development
 * and test databases are ever emptied; production and staging never.
 */
test.group('Database reset | guard', () => {
  test('development and test may reset', ({ assert }) => {
    assert.isNull(schemaResetRefusal({ nodeEnv: 'development' }))
    assert.isNull(schemaResetRefusal({ appEnv: null, nodeEnv: 'test', appDomain: 'sigrak.test' }))
    assert.isNull(schemaResetRefusal({ appEnv: ' Development ', nodeEnv: 'development' }))
    assert.isNull(schemaResetRefusal({ appEnv: 'test', nodeEnv: 'test', appDomain: '' }))
  })

  test('production and staging are refused in every form', ({ assert }) => {
    assert.match(schemaResetRefusal({ nodeEnv: 'production' })!, /NODE_ENV/)
    assert.isString(schemaResetRefusal({ appEnv: 'production', nodeEnv: 'production' }))
    assert.isString(schemaResetRefusal({ appEnv: 'production', nodeEnv: 'development' }))
    assert.isString(schemaResetRefusal({ appEnv: 'staging', nodeEnv: 'production' }))
    assert.isString(schemaResetRefusal({ appEnv: 'staging', nodeEnv: 'development' }))
    assert.isString(schemaResetRefusal({ appEnv: 'demo', nodeEnv: 'test' }))
    assert.isString(schemaResetRefusal({ nodeEnv: ' Production ' }))
    assert.match(
      schemaResetRefusal({ nodeEnv: 'development', appDomain: 'app.sigrak.com' })!,
      /production domain/
    )
    assert.isString(schemaResetRefusal({ nodeEnv: 'test', appDomain: 'sigrak.com' }))
  })
})
