import { lazy, Suspense, useEffect, useId, useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { DeferredSection, SkeletonList } from '~/components/patterns/skeletons'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { Button } from '~/components/ui/button'
import type { MapRegion, MapSelection } from '~/components/maps/boundary_map'
import {
  countLimit,
  stepLabels,
  type CountLevel,
  type CountSteps,
} from '~/components/maps/count_steps'
import { OSM_CREDIT } from '~/components/maps/credits'
import { MissingMapNotice, type MissingProvince } from '~/components/maps/missing_map_notice'
import { formatNumber } from '~/lib/format'
import { formatDate } from '~/lib/dates'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'

/** MapLibre is about 1 MB: loaded after the page itself. */
const BoundaryMap = lazy(() => import('~/components/maps/boundary_map'))

type Row = { code: string; name: string; parent: string; label: string }

type Counts = {
  view: 'own' | 'shared'
  villages: Record<string, number>
  districts: Record<string, number>
  regencies: Record<string, number>
  districtRows: Row[]
  villageRows: Row[]
}

type Props = {
  view: 'own' | 'shared'
  provinceId: number | null
  tiles: {
    boundaries: string
    edition: string
    bytes: number
    layerBytes: Record<string, number>
    basemap: string | null
    basemapBytes: number | null
    /** Whether the basemap starts switched on (off by default, D-493). */
    basemapOn: boolean
  } | null
  /** Provinces with schools but no map file yet (D-493). */
  missingProvinces: MissingProvince[]
  counts?: Counts
  /** Small-count limit and colour steps per level from the settings (RS-73). */
  countSteps?: CountSteps
}

function megabytes(bytes: number) {
  return `${formatNumber(bytes / 1_000_000, { decimals: 1 })} MB`
}

/**
 * Konsol /peta-uji-coba (RS-14 spike, D-437): Jawa Tengah boundaries
 * from PMTiles, synthetic counts ("data contoh") with the "<5" rule,
 * boundary status legend, BIG credit, region search and the same data
 * as a table. Staff with `system_health.view`.
 */
export default function ConsoleMapTrial({
  view,
  provinceId,
  tiles,
  missingProvinces,
  counts,
  countSteps,
}: Props) {
  const t = useT()
  const [basemap, setBasemap] = useState(tiles?.basemapOn ?? false)
  const [hover, setHover] = useState<MapRegion | null>(null)
  const [selection, setSelection] = useState<MapSelection | null>(null)
  const [district, setDistrict] = useState<string | null>(null)
  const [failed, setFailed] = useState(false)
  // The switch moves at once; the counts follow when the server answers.
  const [own, setOwn] = useState(view === 'own')

  const switchView = (next: boolean) => {
    setOwn(next)
    router.get('/peta-uji-coba', next ? { tampilan: 'sekolah' } : {}, {
      only: ['counts', 'view'],
      preserveState: true,
      preserveScroll: true,
      replace: true,
    })
  }

  const pick = (region: MapRegion) => {
    if (region.level === 'district') setDistrict(region.code)
    if (region.level === 'village') setDistrict(region.code.slice(0, 8))
  }

  return (
    <>
      <PageHeader
        title={t('maps.trial.title')}
        description={t('maps.trial.lead')}
        meta={<StatusChip tone="warning">{t('maps.trial.sample_badge')}</StatusChip>}
      />

      <MissingMapNotice provinces={missingProvinces} />

      {!tiles ? (
        <EmptyState
          icon="map"
          title={t('maps.trial.no_tiles_title')}
          description={t('maps.trial.no_tiles_body')}
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
          {/* On phones the info card sits under the map, so it never covers the area tapped. */}
          <div className="relative min-w-0">
            <div
              className="relative h-[52vh] min-h-80 sm:h-[62vh] overflow-hidden rounded-xl border bg-card shadow-xs lg:h-[640px]"
              data-testid="map-frame"
            >
              {failed ? (
                <div className="flex h-full items-center p-6">
                  <EmptyState icon="map" description={t('maps.trial.map_failed')} compact />
                </div>
              ) : (
                <Suspense
                  fallback={
                    <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                      {t('maps.trial.map_loading')}
                    </div>
                  }
                >
                  <BoundaryMap
                    boundariesUrl={tiles.boundaries}
                    basemapUrl={tiles.basemap}
                    basemap={basemap}
                    counts={counts ?? null}
                    countSteps={countSteps}
                    selection={selection}
                    credit={t('maps.trial.credit')}
                    osmCredit={OSM_CREDIT}
                    label={t('maps.trial.map_label')}
                    onHover={setHover}
                    onPick={pick}
                    onFail={() => setFailed(true)}
                  />
                </Suspense>
              )}
            </div>
            <InfoCard region={hover} counts={counts} limit={countLimit(countSteps)} />
            <p className="mt-2 text-xs text-muted-foreground">
              {t('maps.trial.credit')}
              {basemap && tiles.basemap ? ` · ${OSM_CREDIT}` : ''}
            </p>
          </div>

          <aside className="flex min-w-0 flex-col gap-4">
            <div className="rounded-xl border bg-card shadow-xs p-4">
              <Toggle
                label={t('maps.trial.view_label')}
                hint={
                  own
                    ? t('maps.trial.view_hint_own')
                    : t('maps.trial.view_hint_shared', { limit: countLimit(countSteps) })
                }
                checked={own}
                onChange={switchView}
              />
              {tiles.basemap && (
                <div className="mt-3 border-t pt-3">
                  <Toggle
                    label={t('maps.trial.basemap_label')}
                    hint={t('maps.trial.basemap_hint')}
                    checked={basemap}
                    onChange={setBasemap}
                  />
                </div>
              )}
            </div>
            {provinceId !== null && (
              <RegionSearch
                provinceId={provinceId}
                onSelect={(next) => {
                  setSelection(next)
                  if (next.level !== 'regency') setDistrict(next.code.slice(0, 8))
                }}
              />
            )}
            <Legend view={view} steps={countSteps} />
            <div className="rounded-xl border bg-card shadow-xs p-4 text-sm">
              <h2 className="font-bold">{t('maps.trial.sizes_title')}</h2>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                <li>{t('maps.trial.sizes_boundaries', { size: megabytes(tiles.bytes) })}</li>
                {tiles.basemapBytes !== null && (
                  <li>{t('maps.trial.sizes_basemap', { size: megabytes(tiles.basemapBytes) })}</li>
                )}
                <li>{t('maps.trial.sizes_edition', { date: formatDate(tiles.edition) })}</li>
              </ul>
            </div>
          </aside>
        </div>
      )}

      <DeferredSection data="counts" fallback={<SkeletonList rows={6} className="mt-6" />}>
        {counts && <Tables counts={counts} district={district} onDistrict={setDistrict} />}
      </DeferredSection>
    </>
  )
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <div className="flex min-h-11 gap-3">
      <input
        id={id}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        aria-describedby={`${id}-hint`}
        className="mt-0.5 size-5 shrink-0 accent-primary"
      />
      <div>
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <p id={`${id}-hint`} className="text-sm text-muted-foreground">
          {hint}
        </p>
      </div>
    </div>
  )
}

/** A withheld count arrives as 0 and reads "<5" (`privacy.small_count_limit`, D-437). */
function countText(t: ReturnType<typeof useT>, value: number | undefined, limit: number) {
  if (value === undefined) return t('maps.trial.info_count_none')
  return value === 0 ? `<${formatNumber(limit)}` : formatNumber(value)
}

const STATUS_KEYS: Record<string, string> = {
  'Batas Definitif': 'maps.trial.status_definitive',
  'Hasil Kesepakatan': 'maps.trial.status_agreed',
  'Batas Indikatif': 'maps.trial.status_indicative',
}

function InfoCard({
  region,
  counts,
  limit,
}: {
  region: MapRegion | null
  counts?: Counts
  limit: number
}) {
  const t = useT()
  const level = {
    regency: 'maps.trial.info_regency',
    district: 'maps.trial.info_district',
    village: 'maps.trial.info_village',
  } as const
  const count = !region
    ? undefined
    : counts?.[
        region.level === 'village'
          ? 'villages'
          : region.level === 'district'
            ? 'districts'
            : 'regencies'
      ][region.code]
  return (
    <div
      className="mt-2 rounded-md border bg-card px-3 py-2 text-sm sm:pointer-events-none sm:absolute sm:top-2 sm:left-2 sm:mt-0 sm:max-w-xs sm:bg-card/95 sm:shadow-lg"
      aria-live="polite"
      data-testid="map-info"
    >
      {!region ? (
        <p className="text-muted-foreground">{t('maps.trial.info_hint')}</p>
      ) : (
        <>
          <p className="font-bold">
            {t(level[region.level])} {region.name}
          </p>
          {(region.parents.district || region.parents.regency) && (
            <p className="text-muted-foreground">
              {[region.parents.district, region.parents.regency].filter(Boolean).join(', ')}
            </p>
          )}
          {region.status && (
            <p>
              {t('maps.trial.info_status')}: {t(STATUS_KEYS[region.status] ?? region.status)}
            </p>
          )}
          {counts && (
            <p>
              {t('maps.trial.info_count')}: <strong>{countText(t, count, limit)}</strong>
            </p>
          )}
        </>
      )}
    </div>
  )
}

const LEGEND_LEVEL: Record<CountLevel, string> = {
  village: 'maps.trial.legend_villages',
  district: 'maps.trial.legend_districts',
  regency: 'maps.trial.legend_regencies',
}

function Legend({ view, steps }: { view: 'own' | 'shared'; steps?: CountSteps }) {
  const t = useT()
  return (
    <div className="rounded-xl border bg-card shadow-xs p-4 text-sm">
      <h2 className="font-bold">{t('maps.trial.legend_title')}</h2>
      <ul className="mt-2 space-y-2">
        <li className="flex items-center gap-3">
          <svg width="36" height="8" aria-hidden className="shrink-0 text-foreground">
            <line x1="0" y1="4" x2="36" y2="4" stroke="currentColor" strokeWidth="2" />
          </svg>
          {t('maps.trial.legend_solid')}
        </li>
        <li className="flex items-center gap-3">
          <svg width="36" height="8" aria-hidden className="shrink-0 text-foreground">
            <line
              x1="0"
              y1="4"
              x2="36"
              y2="4"
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="6 4"
            />
          </svg>
          {t('maps.trial.legend_dashed')}
        </li>
      </ul>
      <p className="mt-2 text-muted-foreground">{t('maps.trial.legend_note')}</p>

      <h3 className="mt-4 font-semibold">{t('maps.trial.legend_counts')}</h3>
      {(['village', 'district', 'regency'] as CountLevel[]).map((level) => (
        <div key={level} className="mt-2">
          <p className="text-xs text-muted-foreground">{t(LEGEND_LEVEL[level])}</p>
          <ul className="mt-1 grid grid-cols-5 gap-1">
            {stepLabels(level, view === 'own', steps).map((step) => (
              <li key={step.color} className="text-center text-xs tabular-nums">
                <span
                  aria-hidden
                  className="block h-4 rounded-sm border"
                  style={{ backgroundColor: step.color }}
                />
                {step.label}
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="mt-2 text-muted-foreground">{t('maps.trial.legend_none')}</p>
    </div>
  )
}

type Place = {
  id: number
  code: string
  name: string
  kind: string
  bounds: [number, number, number, number] | null
}

async function children(parentId: number): Promise<Place[]> {
  const response = await fetch(`/peta-uji-coba/wilayah?induk=${parentId}`, {
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}`)
  return (await response.json()) as Place[]
}

function RegionSearch({
  provinceId,
  onSelect,
}: {
  provinceId: number
  onSelect: (selection: MapSelection) => void
}) {
  const t = useT()
  const [regencies, setRegencies] = useState<Place[]>([])
  const [districts, setDistricts] = useState<Place[]>([])
  const [villages, setVillages] = useState<Place[]>([])
  const [regency, setRegency] = useState('')
  const [district, setDistrictValue] = useState('')
  const [village, setVillage] = useState('')
  const [error, setError] = useState(false)

  useEffect(() => {
    children(provinceId)
      .then(setRegencies)
      .catch(() => setError(true))
  }, [provinceId])

  const choose = async (
    list: Place[],
    value: string,
    level: MapSelection['level'],
    next?: (places: Place[]) => void
  ) => {
    const place = list.find((item) => String(item.id) === value)
    if (!place) return
    if (place.bounds) {
      const [west, south, east, north] = place.bounds
      onSelect({ level, code: place.code, bounds: [west, south, east, north] })
    }
    if (!next) return
    try {
      setError(false)
      next(await children(place.id))
    } catch {
      setError(true)
    }
  }

  return (
    <div className="rounded-xl border bg-card shadow-xs p-4">
      <h2 className="text-sm font-bold">{t('maps.trial.search_title')}</h2>
      <div className="mt-2 flex flex-col gap-3">
        <PlaceSelect
          label={t('maps.trial.search_regency')}
          places={regencies}
          value={regency}
          onChange={(value) => {
            setRegency(value)
            setDistrictValue('')
            setVillage('')
            setDistricts([])
            setVillages([])
            void choose(regencies, value, 'regency', setDistricts)
          }}
        />
        <PlaceSelect
          label={t('maps.trial.search_district')}
          places={districts}
          value={district}
          onChange={(value) => {
            setDistrictValue(value)
            setVillage('')
            setVillages([])
            void choose(districts, value, 'district', setVillages)
          }}
        />
        <PlaceSelect
          label={t('maps.trial.search_village')}
          places={villages}
          value={village}
          onChange={(value) => {
            setVillage(value)
            void choose(villages, value, 'village')
          }}
        />
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {t('maps.trial.search_failed')}
          </p>
        )}
      </div>
    </div>
  )
}

function PlaceSelect({
  label,
  places,
  value,
  onChange,
}: {
  label: string
  places: Place[]
  value: string
  onChange: (value: string) => void
}) {
  const t = useT()
  const id = useId()
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={places.length === 0}
        onChange={(event) => onChange(event.target.value)}
        className={cn(
          'min-h-11 w-full rounded-md border border-input bg-card px-3 text-base',
          'disabled:cursor-not-allowed disabled:opacity-60'
        )}
      >
        <option value="">{t('maps.trial.search_choose')}</option>
        {places.map((place) => (
          <option key={place.id} value={String(place.id)}>
            {place.name}
          </option>
        ))}
      </select>
    </div>
  )
}

function Tables({
  counts,
  district,
  onDistrict,
}: {
  counts: Counts
  district: string | null
  onDistrict: (code: string) => void
}) {
  const t = useT()
  const districtName = counts.districtRows.find((row) => row.code === district)?.name ?? null
  const villageRows = useMemo(
    () => counts.villageRows.filter((row) => row.parent === district),
    [counts.villageRows, district]
  )

  const districtColumns: DataColumn<Row>[] = [
    {
      id: 'name',
      header: t('maps.trial.table_district'),
      primary: true,
      cell: (row) => row.name,
    },
    { id: 'regency', header: t('maps.trial.table_regency'), cell: (row) => row.parent },
    {
      id: 'count',
      header: t('maps.trial.table_count'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{row.label || '–'}</span>,
    },
  ]
  const villageColumns: DataColumn<Row>[] = [
    {
      id: 'name',
      header: t('maps.trial.search_village'),
      primary: true,
      cell: (row) => row.name,
    },
    {
      id: 'count',
      header: t('maps.trial.table_count'),
      align: 'right',
      cell: (row) => <span className="tabular-nums">{row.label}</span>,
    },
  ]

  return (
    <div className="mt-6 grid gap-4">
      <Section title={t('maps.trial.table_title')} description={t('maps.trial.table_lead')}>
        <DataTable
          rows={counts.districtRows}
          columns={districtColumns}
          getRowId={(row) => row.code}
          caption={t('maps.trial.table_caption')}
          empty={<EmptyState description={t('maps.trial.table_empty')} compact />}
          rowActions={(row) => (
            <Button
              variant={row.code === district ? 'default' : 'outline'}
              size="sm"
              onClick={() => onDistrict(row.code)}
              aria-pressed={row.code === district}
            >
              {t('maps.trial.table_show_villages')}
            </Button>
          )}
        />
      </Section>
      <Section
        title={
          districtName
            ? t('maps.trial.villages_title', { name: districtName })
            : t('maps.trial.search_village')
        }
      >
        {!districtName ? (
          <p className="text-sm text-muted-foreground">{t('maps.trial.villages_pick')}</p>
        ) : (
          <DataTable
            rows={villageRows}
            columns={villageColumns}
            getRowId={(row) => row.code}
            caption={t('maps.trial.villages_caption', { name: districtName })}
            empty={<EmptyState description={t('maps.trial.villages_empty')} compact />}
          />
        )}
      </Section>
    </div>
  )
}
