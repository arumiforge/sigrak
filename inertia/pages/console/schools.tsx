import { Form, Link, usePage } from '@inertiajs/react'
import { PageHeader } from '~/components/patterns/page_header'
import { EmptyState } from '~/components/patterns/empty_state'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { Icon } from '~/components/icon'
import { CONTEXT_PARAM, GLOBAL_PARAM, consoleContextOf, contextHref } from '~/lib/console_context'
import { useT } from '~/lib/i18n'
import { sharedElementName } from '~/lib/motion'
import type { SchoolLevel } from '../../../app/levels/school_levels'

type Props = {
  q: string
  schools: {
    id: number
    name: string
    npsn: string | null
    level: SchoolLevel
    trialDays: number | null
    members: number
  }[]
}

/**
 * Konsol /sekolah: find a school by name or NPSN. Outside Nasional the
 * list holds the schools of the console context (RS-77, admin-panel.md
 * §5), with a way back to all schools when Nasional is allowed.
 */
export default function ConsoleSchools({ q, schools }: Props) {
  const t = useT()
  const { props, url } = usePage()
  const context = consoleContextOf(props as Record<string, unknown>)
  const narrowed = context !== null && context.kind !== 'global'
  const carried = new URL(url, 'http://localhost').searchParams.get(CONTEXT_PARAM)

  return (
    <>
      <PageHeader title={t('console.schools.title')} description={t('console.schools.intro')} />

      {narrowed && (
        <p
          className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground"
          data-testid="schools-context-note"
        >
          <span>
            {t(
              context.kind === 'school'
                ? 'nav.context.schools_in_school_note'
                : 'nav.context.schools_in_region_note',
              { name: context.name }
            )}
          </span>
          {context.globalAllowed && (
            <Link
              href={contextHref(url, GLOBAL_PARAM)}
              className="inline-flex min-h-11 items-center font-semibold text-primary underline-offset-4 hover:underline"
            >
              {t('nav.context.schools_show_all')}
            </Link>
          )}
        </p>
      )}

      <Form action="/sekolah" method="get" className="flex max-w-xl items-end gap-2">
        {carried && <input type="hidden" name={CONTEXT_PARAM} value={carried} />}
        <div className="flex-1">
          <TextField
            label={t('console.schools.search_label')}
            name="q"
            type="search"
            data-page-search
            defaultValue={q}
            placeholder={t('console.schools.search_placeholder')}
          />
        </div>
        <Button type="submit" variant="outline">
          <Icon name="search" />
          {t('console.search.submit')}
        </Button>
      </Form>

      {schools.length === 0 ? (
        <EmptyState className="mt-6" icon="school" description={t('console.schools.empty')} />
      ) : (
        <ul className="mt-6 divide-y rounded-xl border bg-card shadow-xs">
          {schools.map((school) => (
            <li key={school.id}>
              <Link
                href={`/sekolah/${school.id}`}
                prefetch
                className="flex min-h-11 flex-wrap items-center justify-between gap-2 p-4 first:rounded-t-lg last:rounded-b-lg hover:bg-accent"
              >
                <span className="min-w-0">
                  <span
                    className="block w-fit font-semibold"
                    style={{ viewTransitionName: sharedElementName('school-name', school.id) }}
                  >
                    {school.name}
                  </span>
                  <span className="block text-sm text-muted-foreground">
                    {t(`console.levels.${school.level}`)} ·{' '}
                    {school.npsn
                      ? t('console.schools.npsn', { npsn: school.npsn })
                      : t('console.schools.no_npsn')}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">
                  {t('console.schools.members', { count: school.members })} ·{' '}
                  {school.trialDays
                    ? t('console.schools.trial_days', { days: school.trialDays })
                    : t('console.schools.trial_default')}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}
