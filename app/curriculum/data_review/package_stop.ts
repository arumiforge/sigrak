import type { QueryClientContract } from '@adonisjs/lucid/types/database'

export interface PackageFiles {
  /** The data files the package is made of, as paths under `docs/data`. */
  sources: string[]
  /**
   * The package, to find a stop whose file is gone. Leave it out for a
   * package of several files: a stop on one that is gone cannot be ended.
   */
  code?: string
}

/**
 * Whether Pemilik stopped data of a layer package ("Hentikan pemakaian",
 * §7.4), so nobody may activate it. The portions stay locked until `trx`
 * ends: a stop at the same time waits, and then takes the package away
 * again. Ask before any change to the package row, as a stop locks in
 * the same order.
 */
export async function isPackageStopped(
  trx: QueryClientContract,
  { sources, code }: PackageFiles
): Promise<boolean> {
  const portions = (await trx
    .from('data_review_units')
    .where((query) => {
      query.whereIn('source_path', sources)
      if (code) query.orWhere('stopped_package', code)
    })
    .orderBy('id')
    .forUpdate()
    .select('stopped_at')) as { stopped_at: Date | null }[]
  return portions.some((portion) => portion.stopped_at !== null)
}
