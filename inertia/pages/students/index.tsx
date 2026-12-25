import { useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from '@inertiajs/react'
import { DataTable, type DataColumn } from '~/components/data_table/data_table'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { TextField } from '~/components/text_field'
import { Alert, AlertActions, AlertDescription, AlertTitle } from '~/components/ui/alert'
import { Badge } from '~/components/ui/badge'
import { Button } from '~/components/ui/button'
import { formatNumber } from '~/lib/format'
import { useT } from '~/lib/i18n'
import { sharedElementName } from '~/lib/motion'
import { cn } from '~/lib/utils'
import { DRAFTS, PUPILS } from '~/components/students/movement'
import { useListVisit } from '~/components/students/list_visit'

type StudentListItem = {
  publicId: string
  name: string
  nisn: string | null
  nis: string | null
  gender: 'l' | 'p'
  className: string | null
  /** Masked by the server (D-608); shown as it comes. */
  parentWhatsapp: string | null
  status: 'placed' | 'unplaced' | 'left' | 'wrong_input'
}

type Placement = 'all' | 'placed' | 'unplaced' | 'left' | 'wrong_input' | 'deletable'

type Filters = {
  search: string | null
  class: string | null
  placement: Placement
  page: number
}

type Props = {
  scope: 'school' | 'homeroom' | 'none'
  canImport: boolean
  canExport: boolean
  currentYear: string | null
  /** Only the classes in the reader's scope. */
  classes: { publicId: string; name: string }[]
  filters: Filters
  students: {
    data: StudentListItem[]
    meta: { total: number; page: number; perPage: number; lastPage: number }
  }
  /** Drafts about pupils (D-695); `waiting` for the principal. Not for a homeroom reader. */
  movements: { canView: boolean; waiting: number }
}

const LIST = PUPILS
const IMPORT = '/murid/impor'
const EXPORT = '/murid/ekspor'

type Choice = Pick<Filters, 'search' | 'class' | 'placement'>

/** `?penempatan=` in the address (D-149). */
const PLACEMENT_QUERY = {
  placed: 'sudah',
  unplaced: 'belum',
  left: 'keluar',
  wrong_input: 'salah-input',
  deletable: 'boleh-dihapus',
} as const

/** The list's address: `?cari=&kelas=&penempatan=&halaman=`, only what is set. */
function withQuery(path: string, choice: Choice, page = 1) {
  const params = new URLSearchParams()
  const search = choice.search?.trim()
  if (search) params.set('cari', search)
  if (choice.class) params.set('kelas', choice.class)
  if (choice.placement !== 'all') params.set('penempatan', PLACEMENT_QUERY[choice.placement])
  if (page > 1) params.set('halaman', String(page))
  const query = params.toString()
  return query ? `${path}?${query}` : path
}

/**
 * /murid (RS-91, D-694): the pupils the reader may see. The operator and
 * the principal get the whole school, a Wali kelas their own class, and
 * everyone else an explanation. Search, filters and pages live in the
 * URL and run on the server; the parent number arrives masked.
 */
export default function Students({
  scope,
  canImport,
  canExport,
  currentYear,
  classes,
  filters,
  students,
  movements,
}: Props) {
  const t = useT()
  const { data, meta } = students
  const filtered = Boolean(filters.search || filters.class || filters.placement !== 'all')
  /** The empty state carries the import button itself. */
  const empty = meta.total === 0 && !filtered
  const { loading, failed, visit, retry } = useListVisit()

  const description =
    scope === 'homeroom'
      ? classes.length === 1
        ? t('students.list.intro_one_class', { name: classes[0].name })
        : t('students.list.intro_homeroom')
      : scope === 'school'
        ? t('students.list.intro')
        : undefined

  const importButton = (
    <Button asChild>
      <Link href={IMPORT} data-testid="students-import">
        <Icon name="upload" />
        {t('students.import.page.title')}
      </Link>
    </Button>
  )

  const columns: DataColumn<StudentListItem>[] = [
    {
      id: 'name',
      header: t('students.fields.name'),
      primary: true,
      value: (student) => student.name,
      sortable: false,
      size: 220,
      cell: (student) => (
        <Link
          href={`${LIST}/${student.publicId}`}
          className="-my-2.5 inline-flex min-h-11 items-center font-semibold break-words text-primary hover:underline sm:my-0 sm:min-h-0"
        >
          <span style={{ viewTransitionName: sharedElementName('student-name', student.publicId) }}>
            {student.name}
          </span>
        </Link>
      ),
    },
    {
      id: 'class',
      header: t('students.fields.class'),
      cell: (student) =>
        student.className ??
        (student.status === 'left' || student.status === 'wrong_input' ? (
          <StatusChip>{t(`students.statuses.${student.status}`)}</StatusChip>
        ) : (
          <Blank>{t(`students.statuses.${student.status}`)}</Blank>
        )),
    },
    {
      id: 'nisn',
      header: t('students.fields.nisn'),
      cell: (student) => student.nisn ?? <Blank>{t('students.fields.blank')}</Blank>,
    },
    {
      id: 'nis',
      header: t('students.fields.nis'),
      cell: (student) =>
        student.nis ? (
          <span className="sm:inline-block sm:min-w-20">{student.nis}</span>
        ) : (
          <Blank>{t('students.fields.blank')}</Blank>
        ),
    },
    {
      id: 'gender',
      header: t('students.fields.gender'),
      cell: (student) => t(`students.import.values.gender.${student.gender}`),
    },
    {
      id: 'parent_whatsapp',
      header: t('students.fields.parent_whatsapp'),
      cell: (student) =>
        student.parentWhatsapp ? (
          <span className="whitespace-nowrap">{student.parentWhatsapp}</span>
        ) : (
          <Blank>{t('students.fields.blank')}</Blank>
        ),
    },
  ]

  return (
    <>
      <PageHeader
        title={t('students.list.title')}
        description={description}
        meta={
          currentYear && scope !== 'none'
            ? t('students.list.year', { year: currentYear })
            : undefined
        }
        actions={
          (canImport || canExport || movements.canView) &&
          !empty && (
            <>
              {movements.canView && (
                <Button asChild variant="outline">
                  <Link href={DRAFTS} data-testid="students-drafts">
                    <Icon name="proposals" />
                    {t('students.list.drafts')}
                    {movements.waiting > 0 && (
                      <Badge variant="info" size="sm">
                        {t('students.list.drafts_waiting', {
                          count: formatNumber(movements.waiting),
                        })}
                      </Badge>
                    )}
                  </Link>
                </Button>
              )}
              {canExport && meta.total > 0 && (
                <Button asChild variant="outline">
                  {/* A plain link, not an Inertia visit. No `download` attribute: a refused
                      export (too many in an hour) must open as a page, not as a file. */}
                  <a href={withQuery(EXPORT, filters)} data-testid="students-export">
                    <Icon name="download" />
                    {t('students.list.export')}
                  </a>
                </Button>
              )}
              {canImport && importButton}
            </>
          )
        }
      />

      {scope === 'none' ? (
        <EmptyState
          illustration="murid"
          title={t(currentYear ? 'students.list.none_title' : 'students.list.no_year_title')}
          description={t(currentYear ? 'students.list.none_body' : 'students.list.none_no_year')}
        />
      ) : (
        <>
          {!currentYear && (
            <Alert variant="info" className="mb-4" data-testid="students-no-year">
              <AlertTitle>{t('students.list.no_year_title')}</AlertTitle>
              <AlertDescription>
                <p>
                  {t(canImport ? 'students.list.no_year_operator' : 'students.list.no_year_body')}
                </p>
              </AlertDescription>
              {canImport && (
                <AlertActions>
                  <Button asChild variant="outline" size="sm">
                    <Link href="/tahun-ajaran">{t('students.import.page.to_years')}</Link>
                  </Button>
                </AlertActions>
              )}
            </Alert>
          )}

          {empty ? (
            <EmptyState
              illustration="murid"
              title={t('students.list.empty_title')}
              description={t(
                canImport
                  ? 'students.list.empty_operator'
                  : scope === 'homeroom'
                    ? 'students.list.empty_homeroom'
                    : 'students.list.empty_school'
              )}
              action={canImport ? importButton : undefined}
            />
          ) : (
            <>
              <FilterForm
                filters={filters}
                filtered={filtered}
                classes={scope === 'homeroom' ? (classes.length > 1 ? classes : []) : classes}
                showPlacement={scope === 'school'}
                hasYear={currentYear !== null}
                busy={loading}
                onVisit={visit}
              />

              <div className="mb-3 space-y-1 text-sm text-muted-foreground">
                <p aria-live="polite" className="tabular-nums" data-testid="students-count">
                  {t(filtered ? 'students.list.count_filtered' : 'students.list.count', {
                    count: formatNumber(meta.total),
                  })}
                </p>
                {filters.placement === 'deletable' && meta.total > 0 && (
                  <p>{t('students.list.deletable_note')}</p>
                )}
                {canExport && meta.total > 0 && <p>{t('students.list.export_note')}</p>}
              </div>

              <DataTable
                rows={data}
                columns={columns}
                getRowId={(student) => student.publicId}
                caption={t('students.list.caption')}
                loading={loading}
                error={
                  failed ? { message: t('students.list.load_failed'), onRetry: retry } : undefined
                }
                empty={
                  <EmptyState
                    illustration="pencarian"
                    title={t('students.list.no_match_title')}
                    description={t(
                      filters.placement !== 'all' && !filters.search && !filters.class
                        ? 'students.list.no_match_placement'
                        : 'students.list.no_match_body'
                    )}
                    action={
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => visit(LIST)}
                        data-testid="students-clear"
                      >
                        {t('students.list.clear_filters')}
                      </Button>
                    }
                  />
                }
              />

              {meta.lastPage > 1 && !loading && !failed && data.length > 0 && (
                <Pages filters={filters} page={meta.page} last={meta.lastPage} onVisit={visit} />
              )}
            </>
          )}
        </>
      )}
    </>
  )
}

/** "Belum diisi" and the like: quieter than a value, still readable. */
function Blank({ children }: { children: ReactNode }) {
  return <span className="font-normal whitespace-nowrap text-muted-foreground">{children}</span>
}

/**
 * Search, class and placement; "Terapkan" (or Enter) sends them. The
 * fields follow the URL, so Back and "Hapus filter" reset them too.
 */
function FilterForm({
  filters,
  filtered,
  classes,
  showPlacement,
  hasYear,
  busy,
  onVisit,
}: {
  filters: Filters
  filtered: boolean
  classes: Props['classes']
  showPlacement: boolean
  /** Without a running school year nobody has a class, so those two choices say nothing. */
  hasYear: boolean
  busy: boolean
  onVisit: (href: string) => void
}) {
  const t = useT()
  const titleId = useId()
  const current: Choice = {
    search: filters.search ?? '',
    class: filters.class ?? '',
    placement: filters.placement,
  }
  const [draft, setDraft] = useState(current)
  const applied = withQuery(LIST, current)
  const [last, setLast] = useState(applied)
  if (applied !== last) {
    setLast(applied)
    setDraft(current)
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onVisit(withQuery(LIST, draft))
  }

  const showClass = classes.length > 0
  const placements = (
    ['all', 'placed', 'unplaced', 'left', 'wrong_input', 'deletable'] as const
  ).filter(
    (value) =>
      hasYear || (value !== 'placed' && value !== 'unplaced') || value === filters.placement
  )

  return (
    <form
      role="search"
      aria-labelledby={titleId}
      action={LIST}
      method="get"
      onSubmit={submit}
      className={cn(
        'mb-4 grid gap-3 rounded-xl border bg-card p-4 shadow-xs sm:grid-cols-2 xl:items-end',
        showClass && showPlacement
          ? 'xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(12rem,1fr)_auto]'
          : showClass || showPlacement
            ? 'xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]'
            : 'xl:grid-cols-[minmax(0,1fr)_auto]'
      )}
    >
      <h2 id={titleId} className="sr-only">
        {t('students.list.filter_title')}
      </h2>
      <div className="sm:col-span-2 xl:col-span-1">
        <TextField
          label={t('students.list.search')}
          name="cari"
          type="search"
          autoComplete="off"
          maxLength={150}
          data-page-search
          data-testid="students-search"
          value={draft.search ?? ''}
          onChange={(event) => setDraft({ ...draft, search: event.target.value })}
        />
      </div>
      {showClass && (
        <FormField
          label={t('students.fields.class')}
          className={cn('min-w-0', !showPlacement && 'sm:col-span-2 xl:col-span-1')}
        >
          {(field) => (
            <select
              {...field}
              name="kelas"
              value={draft.class ?? ''}
              onChange={(event) => setDraft({ ...draft, class: event.target.value })}
              className={controlClass}
            >
              <option value="">{t('students.list.all_classes')}</option>
              {classes.map((item) => (
                <option key={item.publicId} value={item.publicId}>
                  {item.name}
                </option>
              ))}
            </select>
          )}
        </FormField>
      )}
      {showPlacement && (
        <FormField
          label={t('students.list.placement')}
          className={cn('min-w-0', !showClass && 'sm:col-span-2 xl:col-span-1')}
        >
          {(field) => (
            <select
              {...field}
              name="penempatan"
              value={draft.placement}
              onChange={(event) =>
                setDraft({ ...draft, placement: event.target.value as Placement })
              }
              className={controlClass}
            >
              {placements.map((value) => (
                <option key={value} value={value}>
                  {t(`students.list.placements.${value}`)}
                </option>
              ))}
            </select>
          )}
        </FormField>
      )}
      <div className="flex flex-wrap gap-2 sm:col-span-2 xl:col-span-1">
        <Button type="submit" aria-busy={busy || undefined} className="max-xl:flex-1">
          {t('students.list.apply')}
        </Button>
        {filtered && (
          <Button type="button" variant="ghost" onClick={() => onVisit(LIST)}>
            {t('students.list.clear_filters')}
          </Button>
        )}
      </div>
    </form>
  )
}

/** Previous and next; real links, so they open in a new tab as well. */
function Pages({
  filters,
  page,
  last,
  onVisit,
}: {
  filters: Filters
  page: number
  last: number
  onVisit: (href: string, keepScroll?: boolean) => void
}) {
  const t = useT()
  const label = t('students.list.page', { page: formatNumber(page), last: formatNumber(last) })
  const link = (target: number, text: string) => (
    <Button asChild variant="outline">
      <a
        href={withQuery(LIST, filters, target)}
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
          event.preventDefault()
          onVisit(withQuery(LIST, filters, target), false)
        }}
      >
        {text}
      </a>
    </Button>
  )
  return (
    <nav
      aria-label={t('students.list.pages')}
      className="mt-4 flex flex-wrap items-center justify-between gap-2"
    >
      <p className="text-sm text-muted-foreground tabular-nums">{label}</p>
      <div className="flex gap-2">
        {page > 1 && link(page - 1, t('students.list.previous'))}
        {page < last && link(page + 1, t('students.list.next'))}
      </div>
    </nav>
  )
}
