import { isIP } from 'node:net'
import { Exception } from '@adonisjs/core/exceptions'
import db from '@adonisjs/lucid/services/db'
import type { TransactionClientContract } from '@adonisjs/lucid/types/database'
import { DateTime } from 'luxon'
import { logStaffActivity } from '#accounts/activity_log'
import type StaffUser from '#models/staff_user'
import { APP_TIMEZONE } from '#services/i18n/format'
import { settings } from '#configuration/settings'
import { staffCan, StaffForbiddenException } from './access.js'

/**
 * The CrowdSec allowlist of school IPs (D-479, D-482). Support, Teknis
 * and Admin (`ip_allowlist.manage`) add a school's public IP or range
 * with a reason and an end date, and may end an entry early; every
 * change is logged. The server applies the active entries on a timer:
 * `node ace ip-allowlist:export` writes them as a CrowdSec whitelist
 * (deploy/server/sigrak-ip-allowlist-sync.sh, docs/server/
 * sekolah-satu-ip.md).
 */

/**
 * The widest prefix per family, `ip_allowlist.min_prefix` (Pemilik
 * only): a /16 would cover a whole provider. The default is /24 and /48.
 */
export type MinPrefix = { v4: number; v6: number }

export async function allowlistMinPrefix() {
  return settings.get<MinPrefix>('ip_allowlist.min_prefix')
}

/**
 * Days an entry lasts at most, `ip_allowlist.max_days` (a year by
 * default); it is added again when still needed.
 */
export async function allowlistMaxDays() {
  return settings.get<number>('ip_allowlist.max_days')
}

export type AllowlistRefusal =
  | 'invalid_address'
  | 'private_address'
  | 'too_wide'
  | 'duplicate'
  | 'ends_on_past'
  | 'ends_on_far'
  | 'not_active'

export class AllowlistRefusedException extends Exception {
  static status = 422
  static code = 'E_IP_ALLOWLIST_REFUSED'

  /** Lang key under `ip_allowlist.errors.*`. */
  constructor(readonly reason: AllowlistRefusal) {
    super(`IP allowlist change refused: ${reason}`)
  }
}

export function todayWib(now: DateTime = DateTime.now()) {
  return now.setZone(APP_TIMEZONE).toISODate()!
}

/** IPv4 ranges that never reach the server from a school (private, loopback, link-local, CGNAT, multicast). */
const PRIVATE_V4: [string, number][] = [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.168.0.0', 16],
  ['224.0.0.0', 4],
  ['240.0.0.0', 4],
]

function v4ToInt(address: string) {
  return address.split('.').reduce((sum, part) => sum * 256 + Number(part), 0)
}

function inV4Range(address: string, base: string, prefix: number) {
  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0
  return (v4ToInt(address) & mask) >>> 0 === (v4ToInt(base) & mask) >>> 0
}

function privateV4(address: string) {
  return PRIVATE_V4.some(([base, prefix]) => inV4Range(address, base, prefix))
}

function privateV6(address: string) {
  const lower = address.toLowerCase()
  return (
    lower === '::' ||
    lower === '::1' ||
    /^f[cd]/.test(lower) ||
    /^fe[89ab]/.test(lower) ||
    /^ff/.test(lower) ||
    lower.startsWith('::ffff:')
  )
}

/**
 * Checks what staff typed ("203.0.113.10" or "203.0.113.0/24") against
 * the widest prefix allowed and returns the address and prefix; the
 * database normalises it.
 */
export function parseAddress(
  input: string,
  minPrefix: MinPrefix
): { address: string; prefix: number; family: 4 | 6 } {
  const [address, prefixText, ...rest] = input.trim().split('/')
  const family = isIP(address)
  if (rest.length > 0 || (family !== 4 && family !== 6)) {
    throw new AllowlistRefusedException('invalid_address')
  }
  const full = family === 4 ? 32 : 128
  if (prefixText !== undefined && !/^\d{1,3}$/.test(prefixText)) {
    throw new AllowlistRefusedException('invalid_address')
  }
  const prefix = prefixText === undefined ? full : Number(prefixText)
  if (prefix > full) throw new AllowlistRefusedException('invalid_address')
  if (prefix < (family === 4 ? minPrefix.v4 : minPrefix.v6)) {
    throw new AllowlistRefusedException('too_wide')
  }
  if (family === 4 ? privateV4(address) : privateV6(address)) {
    throw new AllowlistRefusedException('private_address')
  }
  return { address, prefix, family }
}

/** "203.0.113.10/32" → "203.0.113.10"; ranges stay as they are. */
export function displayCidr(cidr: string) {
  return cidr.replace(/\/(32|128)$/, '')
}

function requireManage(staff: StaffUser) {
  if (!staffCan(staff, 'ip_allowlist.manage')) throw new StaffForbiddenException()
}

/** Active: not removed, end date today or later (WIB). */
function activeQuery(client: Pick<TransactionClientContract, 'from'>) {
  return client
    .from('ip_allowlist_entries')
    .whereNull('removed_at')
    .where('ends_on', '>=', todayWib())
}

export async function addAllowlistEntry(
  staff: StaffUser,
  input: { address: string; schoolName: string; reason: string; endsOn: string }
) {
  requireManage(staff)
  const { address, prefix } = parseAddress(input.address, await allowlistMinPrefix())
  const today = todayWib()
  if (input.endsOn < today) throw new AllowlistRefusedException('ends_on_past')
  const latest = DateTime.fromISO(today)
    .plus({ days: await allowlistMaxDays() })
    .toISODate()!
  if (input.endsOn > latest) throw new AllowlistRefusedException('ends_on_far')

  return db.transaction(async (trx) => {
    const normalised = await trx.rawQuery('SELECT network(?::inet)::text AS cidr', [
      `${address}/${prefix}`,
    ])
    const [{ cidr }] = normalised.rows as { cidr: string }[]
    // One active entry per range; serialised so two staff cannot add it twice.
    await trx.rawQuery('SELECT pg_advisory_xact_lock(hashtext(?))', [`ip_allowlist:${cidr}`])
    const existing = await activeQuery(trx).whereRaw('cidr = ?::cidr', [cidr]).first()
    if (existing) throw new AllowlistRefusedException('duplicate')
    const now = new Date()
    const [row] = await trx
      .table('ip_allowlist_entries')
      .insert({
        cidr,
        school_name: input.schoolName,
        reason: input.reason,
        ends_on: input.endsOn,
        created_by_staff_id: staff.id,
        created_at: now,
        updated_at: now,
      })
      .returning('id')
    const id = Number(row.id ?? row)
    await logStaffActivity(
      staff,
      'ip_allowlist.add',
      'ip_allowlist',
      id,
      { cidr, school_name: input.schoolName, reason: input.reason, ends_on: input.endsOn },
      trx
    )
    return { id, cidr }
  })
}

/** Ends an active entry now ("Hapus dari daftar"); the row stays for the log. */
export async function removeAllowlistEntry(staff: StaffUser, id: number) {
  requireManage(staff)
  return db.transaction(async (trx) => {
    const entry = (await trx.from('ip_allowlist_entries').where('id', id).forUpdate().first()) as
      | { id: number; cidr: string; school_name: string; removed_at: Date | null; ends_on: string }
      | undefined
    if (!entry) return false
    if (entry.removed_at) throw new AllowlistRefusedException('not_active')
    const now = new Date()
    await trx
      .from('ip_allowlist_entries')
      .where('id', id)
      .update({ removed_at: now, removed_by_staff_id: staff.id, updated_at: now })
    await logStaffActivity(
      staff,
      'ip_allowlist.remove',
      'ip_allowlist',
      id,
      { cidr: entry.cidr, school_name: entry.school_name },
      trx
    )
    return true
  })
}

/** The ranges the server applies now, sorted. */
export async function activeRanges(): Promise<string[]> {
  const rows = (await activeQuery(db)
    .select(db.raw('cidr::text AS cidr'))
    .groupBy('cidr')
    .orderBy('cidr')) as { cidr: string }[]
  return rows.map((row) => row.cidr)
}

/**
 * The CrowdSec postoverflow whitelist for the active entries
 * (/etc/crowdsec/postoverflows/s01-whitelist/sigrak-sekolah.yaml).
 * Single addresses go under `ip`, ranges under `cidr`. Only addresses
 * and ranges: school names and reasons stay in the console. Loopback is
 * always listed: CrowdSec refuses to start with a whitelist that has no
 * entry at all, and 127.0.0.1 is never a client address behind nginx.
 */
export async function crowdsecWhitelist(): Promise<string> {
  const ranges = await activeRanges()
  const ips = [...ranges.filter((cidr) => /\/(32|128)$/.test(cidr)).map(displayCidr), '127.0.0.1']
  const cidrs = ranges.filter((cidr) => !/\/(32|128)$/.test(cidr))
  const yamlList = (values: string[]) =>
    values.length === 0 ? ' []' : '\n' + values.map((value) => `    - "${value}"`).join('\n')
  return [
    '# Generated by `node ace ip-allowlist:export` from the console (D-482). Do not edit by hand.',
    'name: sigrak/sekolah-whitelist',
    'description: "Public IPs of partner schools: never banned (D-479, D-482)"',
    'whitelist:',
    '  reason: "school NAT, many pupils behind one IP"',
    `  ip:${yamlList(ips)}`,
    `  cidr:${yamlList(cidrs)}`,
    '',
  ].join('\n')
}
