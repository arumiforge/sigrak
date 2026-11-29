import { BaseSchema } from '@adonisjs/lucid/schema'

/**
 * Regions go down to villages (desa/kelurahan) for all of Indonesia
 * (D-492, RS-21), imported from SIGRAK's copy of Fondasi's `wilayah`
 * set by `node ace regions:import`.
 *
 * - `level` gains `village`; a village sits under a kecamatan and its
 *   Kemendagri code is `xx.xx.xx.xxxx`.
 * - `village_kind` (`desa` | `kelurahan`) on villages only, from the
 *   first digit of the last code part (Permendagri 72/2019: 1 kelurahan,
 *   2 desa; 3 is a desa adat in Papua, kept as `desa`).
 * - `postal_code` (5 digits) on villages only, from the `kodepos` set.
 * - Village names repeat inside one kecamatan (a desa and a kelurahan
 *   of the same name, 16 cases in 2026-02-13), so the unique active
 *   name index covers province, regency and district only.
 * - Indexes: prefix search on the name for pickers, and children by
 *   level under a parent. The code is already unique (index).
 * - `region_imports` records each national import (data set versions,
 *   file hashes, counts), so a repeated import of the same files is
 *   skipped. Owner-written reference data like `regions`.
 *
 * `school_directory_entries.village_id` is the matching village of a
 * directory row (by name inside its kecamatan, NULL when no match).
 */
export default class extends BaseSchema {
  async up() {
    this.schema.alterTable('regions', (table) => {
      table.string('village_kind', 10).nullable()
      table.string('postal_code', 5).nullable()
    })

    this.schema.raw(`
      ALTER TABLE regions
        DROP CONSTRAINT regions_level_check,
        ADD CONSTRAINT regions_level_check
          CHECK (level IN ('province', 'regency', 'district', 'village')),
        DROP CONSTRAINT regions_kemendagri_code_format_check,
        ADD CONSTRAINT regions_kemendagri_code_format_check CHECK (
          (level = 'province' AND kemendagri_code ~ '^[0-9]{2}$')
          OR (level = 'regency' AND kemendagri_code ~ '^[0-9]{2}\\.[0-9]{2}$')
          OR (level = 'district' AND kemendagri_code ~ '^[0-9]{2}\\.[0-9]{2}\\.[0-9]{2}$')
          OR (level = 'village' AND kemendagri_code ~ '^[0-9]{2}\\.[0-9]{2}\\.[0-9]{2}\\.[0-9]{4}$')),
        ADD CONSTRAINT regions_village_kind_check CHECK (
          CASE WHEN level = 'village' THEN coalesce(village_kind IN ('desa', 'kelurahan'), false)
          ELSE village_kind IS NULL END),
        ADD CONSTRAINT regions_postal_code_check CHECK (
          postal_code IS NULL OR (level = 'village' AND postal_code ~ '^[0-9]{5}$'))
    `)

    this.schema.raw(`DROP INDEX regions_active_name_unique`)
    this.schema.raw(`
      CREATE UNIQUE INDEX regions_active_name_unique
        ON regions (coalesce(parent_id, 0), coalesce(regency_kind, ''), lower(name))
        WHERE status = 'active' AND level <> 'village'
    `)
    this.schema.raw(
      `CREATE INDEX regions_name_prefix_index ON regions (lower(name) text_pattern_ops)`
    )
    this.schema.raw(`CREATE INDEX regions_parent_level_index ON regions (parent_id, level)`)

    // Same rule as before, one level deeper: the parent is one level up
    // and its code is the prefix of the child's code.
    this.schema.raw(`
      CREATE OR REPLACE FUNCTION regions_check_parent() RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE
        parent regions%ROWTYPE;
      BEGIN
        IF NEW.parent_id IS NULL THEN
          RETURN NEW;
        END IF;
        SELECT * INTO parent FROM regions WHERE id = NEW.parent_id;
        IF NOT ((parent.level = 'province' AND NEW.level = 'regency')
             OR (parent.level = 'regency' AND NEW.level = 'district')
             OR (parent.level = 'district' AND NEW.level = 'village')) THEN
          RAISE EXCEPTION 'regions: a % cannot sit under a %', NEW.level, parent.level
            USING ERRCODE = 'check_violation';
        END IF;
        IF left(NEW.kemendagri_code, length(parent.kemendagri_code) + 1) <> parent.kemendagri_code || '.' THEN
          RAISE EXCEPTION 'regions: code % does not start with its parent code %',
            NEW.kemendagri_code, parent.kemendagri_code
            USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
      END
      $$
    `)

    this.schema.createTable('region_imports', (table) => {
      table.bigIncrements('id')
      // Versions and SHA-256 of the files read; equal keys skip the import.
      table.string('import_key', 255).notNullable().index()
      table.string('wilayah_version', 20).notNullable()
      table.string('kodepos_version', 20).notNullable()
      table.integer('inserted').notNullable()
      table.integer('updated').notNullable()
      table.integer('unchanged').notNullable()
      table.integer('total').notNullable()
      table.timestamp('created_at', { useTz: true }).notNullable()
    })
    this.schema.raw(`REVOKE INSERT, UPDATE, DELETE ON region_imports FROM sigrak_app`)

    this.schema.alterTable('school_directory_entries', (table) => {
      table
        .bigInteger('village_id')
        .nullable()
        .references('id')
        .inTable('regions')
        .onDelete('RESTRICT')
        .index()
    })
  }

  async down() {
    this.schema.alterTable('school_directory_entries', (table) => {
      table.dropColumn('village_id')
    })
    this.schema.dropTable('region_imports')
    this.schema.raw(`DELETE FROM regions WHERE level = 'village'`)
    this.schema.raw(`
      CREATE OR REPLACE FUNCTION regions_check_parent() RETURNS trigger LANGUAGE plpgsql AS $$
      DECLARE
        parent regions%ROWTYPE;
      BEGIN
        IF NEW.parent_id IS NULL THEN
          RETURN NEW;
        END IF;
        SELECT * INTO parent FROM regions WHERE id = NEW.parent_id;
        IF NOT ((parent.level = 'province' AND NEW.level = 'regency')
             OR (parent.level = 'regency' AND NEW.level = 'district')) THEN
          RAISE EXCEPTION 'regions: a % cannot sit under a %', NEW.level, parent.level
            USING ERRCODE = 'check_violation';
        END IF;
        IF left(NEW.kemendagri_code, length(parent.kemendagri_code) + 1) <> parent.kemendagri_code || '.' THEN
          RAISE EXCEPTION 'regions: code % does not start with its parent code %',
            NEW.kemendagri_code, parent.kemendagri_code
            USING ERRCODE = 'check_violation';
        END IF;
        RETURN NEW;
      END
      $$
    `)
    this.schema.raw(`DROP INDEX regions_parent_level_index`)
    this.schema.raw(`DROP INDEX regions_name_prefix_index`)
    this.schema.raw(`DROP INDEX regions_active_name_unique`)
    this.schema.raw(`
      CREATE UNIQUE INDEX regions_active_name_unique
        ON regions (coalesce(parent_id, 0), coalesce(regency_kind, ''), lower(name))
        WHERE status = 'active'
    `)
    this.schema.raw(`
      ALTER TABLE regions
        DROP CONSTRAINT regions_postal_code_check,
        DROP CONSTRAINT regions_village_kind_check,
        DROP CONSTRAINT regions_kemendagri_code_format_check,
        ADD CONSTRAINT regions_kemendagri_code_format_check CHECK (
          (level = 'province' AND kemendagri_code ~ '^[0-9]{2}$')
          OR (level = 'regency' AND kemendagri_code ~ '^[0-9]{2}\\.[0-9]{2}$')
          OR (level = 'district' AND kemendagri_code ~ '^[0-9]{2}\\.[0-9]{2}\\.[0-9]{2}$')),
        DROP CONSTRAINT regions_level_check,
        ADD CONSTRAINT regions_level_check CHECK (level IN ('province', 'regency', 'district'))
    `)
    this.schema.alterTable('regions', (table) => {
      table.dropColumn('postal_code')
      table.dropColumn('village_kind')
    })
  }
}
