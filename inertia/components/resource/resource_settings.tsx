import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { ContextSourceBadge } from '~/components/layers/context_source_badge'
import { EmptyState } from '~/components/patterns/empty_state'
import { Button } from '~/components/ui/button'
import { sourceViewOf, type SourceView } from '~/lib/console_context'
import { resourceSettingsOf } from '~/lib/console_resource'
import { useT } from '~/lib/i18n'

/**
 * The Pengaturan tab of a school (admin-panel.md §17, D-590): the
 * values that hold for this school, read only, grouped as on the
 * Pengaturan page, each with where it comes from (Nasional, Wilayah,
 * this school). A secret shows only that it is set. Changes happen
 * on the Pengaturan page in this school's context ("Ubah di
 * Pengaturan"), so approvals and history stay in one place.
 */
export function ResourceSettings({ settings }: { settings: unknown }) {
  const t = useT()
  const { groups, editHref } = resourceSettingsOf<SourceView>(settings, sourceViewOf)

  const edit = editHref && (
    <Button asChild variant="outline" data-testid="settings-edit">
      <Link href={editHref}>
        <Icon name="settings" />
        {t('console_resource.settings.edit')}
      </Link>
    </Button>
  )

  if (groups.length === 0) {
    return (
      <EmptyState
        icon="settings"
        compact
        description={t('console_resource.settings.empty')}
        action={edit || undefined}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{t('console_resource.settings.intro')}</p>
        {edit}
      </div>
      {groups.map((group) => (
        <section
          key={group.group || 'other'}
          aria-label={group.group || t('console_resource.settings.other')}
          className="rounded-xl border bg-card"
        >
          <h3 className="border-b px-4 py-3 text-sm font-semibold">
            {group.group || t('console_resource.settings.other')}
          </h3>
          <dl className="divide-y">
            {group.items.map((item) => (
              <div
                key={item.key}
                className="grid gap-1 px-4 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_auto] sm:items-center sm:gap-3"
                data-testid={`setting-${item.key}`}
              >
                <dt className="font-medium">{item.label}</dt>
                <dd className="text-sm">
                  {item.secret ? (
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Icon name="lock" size={14} />
                      {t('console_resource.settings.secret')}
                    </span>
                  ) : item.value === null || item.value === '' ? (
                    <span className="text-muted-foreground">
                      {t('console_resource.detail.empty_value')}
                    </span>
                  ) : (
                    <span className="break-words">{item.value}</span>
                  )}
                </dd>
                <dd>{item.source && <ContextSourceBadge source={item.source} />}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  )
}
