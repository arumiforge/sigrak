import { useMemo } from 'react'
import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { EmptyState } from '~/components/patterns/empty_state'
import { SettingCard } from '~/components/settings_editor/setting_card'
import {
  editorPropsOf,
  groupFields,
  type SettingField,
} from '~/components/settings_editor/settings_draft'
import { Button } from '~/components/ui/button'
import { resourceSettingsHrefOf, type ResourceSettingsPayload } from '~/lib/console_resource'
import { useT } from '~/lib/i18n'

/** Lock notes stay: they say why the value cannot change anywhere, not just here. */
const KEPT_REASONS: ReadonlySet<SettingField['reason']> = new Set(['locked_above', 'env'])

/**
 * The tab never edits: no control, no "Atur untuk konteks ini", no lock, and no note on why
 * this person cannot edit; a lock from above or from the server environment still shows.
 */
const readOnly = (field: SettingField): SettingField => ({
  ...field,
  editable: false,
  lockable: false,
  reason: KEPT_REASONS.has(field.reason) ? field.reason : null,
  state: field.state === 'level_not_allowed' ? 'default' : field.state,
})

const noEdit = () => {}

/**
 * The Pengaturan tab of a school (admin-panel.md §7 and §17, D-589,
 * D-591): the entries a school can hold with the value in force here,
 * its source and any waiting change, as the /pengaturan cards show
 * them, but read only. Settings change in one place: "Ubah di
 * Pengaturan" opens that page in this school's context.
 */
export function ResourceSettings({ settings }: { settings: ResourceSettingsPayload | undefined }) {
  const t = useT()
  const groups = useMemo(() => {
    const editor = editorPropsOf((settings ?? {}) as unknown as Record<string, unknown>)
    return groupFields(editor.groups, editor.fields.map(readOnly))
  }, [settings])
  const editHref = resourceSettingsHrefOf(settings)

  const editButton = editHref ? (
    <Button asChild size="sm" className="self-start sm:self-auto">
      <Link href={editHref} data-testid="settings-edit">
        <Icon name="edit" size={16} />
        {t('console_resource.settings.edit')}
      </Link>
    </Button>
  ) : null

  return (
    <div className="space-y-6" data-testid="school-settings">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm text-muted-foreground">
          {t('console_resource.settings.intro')}
        </p>
        {editButton}
      </div>
      {groups.length === 0 ? (
        <EmptyState icon="settings" description={t('console_resource.settings.empty')} />
      ) : (
        groups.map((group) => (
          <section
            key={group.key}
            aria-labelledby={`pengaturan-${group.key}`}
            className="space-y-3"
          >
            <h2 id={`pengaturan-${group.key}`} className="text-lg font-semibold">
              {group.label}
            </h2>
            <div className="grid gap-3 xl:grid-cols-2">
              {group.fields.map((field) => (
                <SettingCard
                  key={field.key}
                  field={field}
                  edit={undefined}
                  level="school"
                  problem={null}
                  serverError={null}
                  highlighted={false}
                  onEdit={noEdit}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  )
}
