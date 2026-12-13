import { test } from '@japa/runner'
import env from '#start/env'
import {
  canonicalJson,
  checksumOf,
  MAX_PACKAGE_BYTES,
  MAX_PACKAGE_DEPTH,
  MAX_PACKAGE_ITEMS,
  packageKey,
  PackageRefusedException,
  readPackage,
  signatureOf,
  signPackage,
  travels,
  type PackageItem,
} from '#configuration/packages'
import { registry } from '#configuration/registry'
import type { SettingEntry } from '#configuration/types'

/**
 * Setting packages (RS-73 part f, D-575): the canonical form, the
 * checksum and signature, and the strict reading of a file. Anything
 * unexpected refuses the whole file.
 */

const KEY = 'k'.repeat(32)
const OTHER_KEY = 'o'.repeat(32)

const ITEM: PackageItem = {
  key: 'test_only.package_flag',
  level: 'regency',
  scope: '33.99',
  value: true,
  locked: false,
  base_version: 2,
}

function refusal(work: () => unknown) {
  try {
    work()
  } catch (error) {
    if (error instanceof PackageRefusedException) return error.reason
    throw error
  }
  return null
}

/** A signed file as text, after `change` edits the parsed object. */
function fileText(change: (file: Record<string, any>) => void = () => {}, items = [ITEM]) {
  const file = JSON.parse(JSON.stringify(signPackage(items, KEY))) as Record<string, any>
  change(file)
  return JSON.stringify(file)
}

/** Re-signs a file after its items changed, as someone with the key would. */
function resign(file: Record<string, any>, key = KEY) {
  file.checksum = checksumOf(file.items)
  file.signature = signatureOf(file as never, key)
}

test.group('Configuration | setting packages, file format', () => {
  test('canonical JSON sorts keys at every depth and drops undefined', ({ assert }) => {
    assert.equal(
      canonicalJson({ b: 1, a: { d: [2, { z: 1, y: null }], c: 'x' }, e: undefined }),
      '{"a":{"c":"x","d":[2,{"y":null,"z":1}]},"b":1}'
    )
    assert.equal(checksumOf([{ b: 1, a: 2 }]), checksumOf([{ a: 2, b: 1 }]))
    assert.match(checksumOf([ITEM]), /^[0-9a-f]{64}$/)
  })

  test('a signed file reads back the same', ({ assert }) => {
    const file = readPackage(fileText(), KEY)
    assert.deepEqual(file.items, [ITEM])
    assert.equal(file.format_version, 1)
    assert.match(file.signature, /^[0-9a-f]{64}$/)
  })

  test('a changed value, header or checksum, or another key, is refused as bad_signature', ({
    assert,
  }) => {
    const changedValue = fileText((file) => (file.items[0].value = false))
    assert.equal(
      refusal(() => readPackage(changedValue, KEY)),
      'bad_signature'
    )
    const changedEnv = fileText((file) => (file.source_env = 'production'))
    assert.equal(
      refusal(() => readPackage(changedEnv, KEY)),
      'bad_signature'
    )
    const newChecksum = fileText((file) => {
      file.items[0].value = false
      file.checksum = checksumOf(file.items)
    })
    assert.equal(
      refusal(() => readPackage(newChecksum, KEY)),
      'bad_signature'
    )
    assert.equal(
      refusal(() => readPackage(fileText(), OTHER_KEY)),
      'bad_signature'
    )
    const otherSigner = fileText((file) => resign(file, OTHER_KEY))
    assert.equal(
      refusal(() => readPackage(otherSigner, KEY)),
      'bad_signature'
    )
    const upperCase = fileText((file) => (file.signature = file.signature.toUpperCase()))
    assert.equal(
      refusal(() => readPackage(upperCase, KEY)),
      'bad_signature'
    )
  })

  test('a file that is not this shape is refused as bad_file', ({ assert }) => {
    const cases = [
      'not json',
      '[]',
      'null',
      fileText((file) => (file.extra = 1)),
      fileText((file) => delete file.created_at),
      fileText((file) => (file.source_env = 'Staging<script>')),
      fileText((file) => (file.created_at = 'kemarin')),
      fileText((file) => (file.items = {})),
      fileText((file) => {
        file.items[0].extra = 1
        resign(file)
      }),
      fileText((file) => {
        file.items[0].scope = '33.99; DROP'
        resign(file)
      }),
      fileText((file) => {
        file.items[0].locked = 'yes'
        resign(file)
      }),
      fileText((file) => {
        file.items[0].base_version = -1
        resign(file)
      }),
      fileText((file) => {
        file.items.push({ ...file.items[0] })
        resign(file)
      }),
    ]
    for (const text of cases) {
      assert.equal(
        refusal(() => readPackage(text, KEY)),
        'bad_file',
        text.slice(0, 80)
      )
    }
  })

  test('a deeply nested file is refused as bad_file, never a stack overflow', ({ assert }) => {
    // Unsigned (a made-up signature): refused before any recursive walk.
    const levels = 200_000
    const header = JSON.parse(fileText()) as Record<string, unknown>
    const deep =
      `{"format_version":1,"source_env":"staging","created_at":${JSON.stringify(header.created_at)},` +
      `"checksum":"${'a'.repeat(64)}","signature":"${'b'.repeat(64)}","items":[{"key":"${ITEM.key}",` +
      `"level":"global","scope":null,"locked":false,"base_version":1,"value":` +
      `${'['.repeat(levels)}${']'.repeat(levels)}}]}`
    assert.isBelow(Buffer.byteLength(deep), MAX_PACKAGE_BYTES)
    assert.equal(
      refusal(() => readPackage(deep, KEY)),
      'bad_file'
    )

    // Signed with the key: the limit holds too. The items array is level 1, an item level 2.
    const nested = (depth: number) => {
      let value: unknown = true
      for (let index = 0; index < depth; index++) value = [value]
      return value as PackageItem['value']
    }
    const atLimit = { ...ITEM, value: nested(MAX_PACKAGE_DEPTH - 2) }
    assert.deepEqual(readPackage(fileText(() => {}, [atLimit]), KEY).items, [atLimit])
    const overLimit = { ...ITEM, value: nested(MAX_PACKAGE_DEPTH - 1) }
    assert.equal(
      refusal(() => readPackage(fileText(() => {}, [overLimit]), KEY)),
      'bad_file'
    )
  })

  test('another format version, too many items and too many bytes are refused', ({ assert }) => {
    const version = fileText((file) => {
      file.format_version = 2
      resign(file)
    })
    assert.equal(
      refusal(() => readPackage(version, KEY)),
      'wrong_format_version'
    )

    const many = Array.from({ length: MAX_PACKAGE_ITEMS + 1 }, (_, index) => ({
      ...ITEM,
      scope: `33.${String(index).padStart(3, '0')}`,
    }))
    assert.equal(
      refusal(() => readPackage(JSON.stringify(signPackage(many, KEY)), KEY)),
      'too_many_items'
    )

    const large = Buffer.alloc(MAX_PACKAGE_BYTES + 1, 0x20)
    assert.equal(
      refusal(() => readPackage(large, KEY)),
      'too_large'
    )
  })

  test('the key is used only when it has 32 characters or more', ({ assert, cleanup }) => {
    const previous = env.get('CONFIG_PACKAGE_KEY')
    cleanup(() => env.set('CONFIG_PACKAGE_KEY', previous as never))
    env.set('CONFIG_PACKAGE_KEY', undefined as never)
    assert.isNull(packageKey())
    env.set('CONFIG_PACKAGE_KEY', '' as never)
    assert.isNull(packageKey())
    env.set('CONFIG_PACKAGE_KEY', 'x'.repeat(31) as never)
    assert.isNull(packageKey())
    env.set('CONFIG_PACKAGE_KEY', KEY as never)
    assert.equal(packageKey(), KEY)
  })

  test('secrets, env-backed entries and person levels never travel', ({ assert }) => {
    for (const entry of registry.all() as SettingEntry[]) {
      if (entry.type.kind === 'secret' || entry.env) {
        for (const level of ['global', 'province', 'regency', 'district', 'school']) {
          assert.isFalse(travels(entry, level), `${entry.key} at ${level}`)
        }
      }
      assert.isFalse(travels(entry, 'user'), entry.key)
      assert.isFalse(travels(entry, 'staff'), entry.key)
    }
    assert.isFalse(travels(registry.get('turnstile.secret_key'), 'global'))
    assert.isTrue(travels(registry.get('theme.tokens'), 'global'))
  })
})
