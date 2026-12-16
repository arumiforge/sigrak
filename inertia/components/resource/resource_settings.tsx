import { useMemo } from 'react'
import { Link } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { editorPropsOf } from '~/components/settings_editor/settings_draft'
import { SettingsEditor } from '~/components/settings_editor/settings_editor'
import { Button } from '~/components/ui/button'
import { resourceSettingsTargetOf, type ResourceSettingsPayload } from '~/lib/console_resource'
import { useT } from '~/lib/i18n'

/**
 * The Pengaturan tab of a school (admin-panel.md §7 and §17, D-589,
 * D-591): the same editor as /pengaturan in this school's context, with
 * the entries a school can hold, their value states, the edits bar and
 * the change flow. The draft goes to `POST /pengaturan` with the tab's
 * exact `konteks` (`sekolah-<id>`), so nothing new can be written from
 * here. "Buka di Pengaturan" opens the full page in the same context.
 */
export function ResourceSettings({ settings }: { settings: ResourceSettingsPayload | undefined }) {
  const t = useT()
  const editor = useMemo(
    () => editorPropsOf((settings ?? {}) as unknown as Record<string, unknown>),
    [settings]
  )
  const { konteks, editHref } = resourceSettingsTargetOf(settings)

  return (
    <div className="space-y-4" data-testid="school-settings">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-2xl text-sm text-muted-foreground">
          {t('console_resource.settings.intro')}
        </p>
        {editHref && (
          <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
            <Link href={editHref} data-testid="settings-edit">
              <Icon name="settings" size={16} />
              {t('console_resource.settings.edit')}
            </Link>
          </Button>
        )}
      </div>
      <SettingsEditor
        editor={editor}
        konteks={konteks}
        emptyDescription={t('console_resource.settings.empty')}
      />
    </div>
  )
}
