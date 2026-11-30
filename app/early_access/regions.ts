import i18nManager from '@adonisjs/i18n/services/main'
import Region from '#models/region'

/**
 * The kabupaten/kota choice on the public forms (RS-32): provinces and
 * their regencies, labelled "Kabupaten Kudus" / "Kota Semarang". Region
 * data changes only through imports, so a process keeps the list for
 * ten minutes.
 */
export type RegencyOptions = {
  provinces: { id: number; name: string }[]
  regencies: { id: number; provinceId: number; label: string }[]
}

const CACHE_MS = 10 * 60 * 1000
let cached: { value: RegencyOptions; until: number } | null = null

export async function regencyOptions(): Promise<RegencyOptions> {
  if (cached && cached.until > Date.now()) return cached.value
  const i18n = i18nManager.locale('id')
  const rows = await Region.query()
    .whereIn('level', ['province', 'regency'])
    .where('status', 'active')
    .orderBy('name', 'asc')
  const value: RegencyOptions = {
    provinces: rows
      .filter((row) => row.level === 'province')
      .map((row) => ({ id: row.id, name: row.name })),
    regencies: rows
      .filter((row) => row.level === 'regency' && row.parentId !== null)
      .map((row) => ({
        id: row.id,
        provinceId: row.parentId!,
        label: i18n.t(`regions.kinds.${row.kind}`, { name: row.name }),
      })),
  }
  cached = { value, until: Date.now() + CACHE_MS }
  return value
}

/** Forgets the cached list (tests seed their own regions). */
export function clearRegencyOptions() {
  cached = null
}
