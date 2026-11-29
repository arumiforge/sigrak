import { RegionSchema } from '#database/schema'
import { belongsTo, hasMany } from '@adonisjs/lucid/orm'
import type { BelongsTo, HasMany } from '@adonisjs/lucid/types/relations'

export type RegionLevel = 'province' | 'regency' | 'district' | 'village'
export type RegencyKind = 'kabupaten' | 'kota'
export type VillageKind = 'desa' | 'kelurahan'
export type RegionStatus = 'active' | 'retired'
/** The word the UI puts before the name (lang key `regions.kinds.<kind>`). */
export type RegionKind = 'province' | RegencyKind | 'district' | VillageKind

/**
 * One node of the region tree (D-456, D-466): a province, a kabupaten
 * or kota (`regency`), a kecamatan (`district`) or a desa/kelurahan
 * (`village`, D-492). Keyed by the Kemendagri code (`33`, `33.19`,
 * `33.19.03`, `33.19.03.2001`) with the Kemendikdasmen/Dapodik code
 * alongside; villages carry their kind and postal code. Reference data:
 * written by migrations, seeders and `regions:import` only
 * (app/regions/region_list.ts, app/regions/national_import.ts).
 */
export default class Region extends RegionSchema {
  declare level: RegionLevel
  declare regencyKind: RegencyKind | null
  declare villageKind: VillageKind | null
  declare status: RegionStatus

  @belongsTo(() => Region, { foreignKey: 'parentId' })
  declare parent: BelongsTo<typeof Region>

  @hasMany(() => Region, { foreignKey: 'parentId' })
  declare children: HasMany<typeof Region>

  get kind(): RegionKind {
    if (this.level === 'regency') return this.regencyKind ?? 'kabupaten'
    if (this.level === 'village') return this.villageKind ?? 'desa'
    return this.level
  }
}
