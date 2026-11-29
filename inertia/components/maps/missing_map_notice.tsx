import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { useT } from '~/lib/i18n'

export type MissingProvince = { code: string; name: string }

/**
 * Page banner (feedback tier 5) on the console when provinces have
 * schools but no map file in maps/index.json yet (D-493). Nothing is
 * shown when every province with schools is covered. The owner builds
 * the file with scripts/data/boundaries/tiles.sh and uploads it with
 * `node ace maps:publish`.
 */
export function MissingMapNotice({
  provinces,
  showLink = false,
}: {
  provinces: MissingProvince[] | null | undefined
  /** On pages other than Peta uji coba: a link to it. */
  showLink?: boolean
}) {
  const t = useT()
  if (!provinces || provinces.length === 0) return null

  return (
    <div
      role="status"
      className="mb-6 flex items-start gap-3 rounded-lg border border-warning/35 bg-warning-soft p-4 text-sm"
      data-testid="missing-map-notice"
    >
      <Icon name="warning" size={18} className="mt-0.5 shrink-0 text-warning" />
      <div className="min-w-0">
        <p className="font-semibold">{t('maps.coverage.title')}</p>
        <p className="mt-1">{t('maps.coverage.body')}</p>
        <ul className="mt-2 list-disc pl-5">
          {provinces.map((province) => (
            <li key={province.code}>{province.name}</li>
          ))}
        </ul>
        <p className="mt-2 text-muted-foreground">
          {t('maps.coverage.how', {
            script: 'scripts/data/boundaries/tiles.sh',
            command: 'node ace maps:publish',
          })}
        </p>
        {showLink && (
          <Link
            href="/peta-uji-coba"
            className="mt-1 inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4"
          >
            {t('maps.coverage.open_trial')}
          </Link>
        )}
      </div>
    </div>
  )
}
