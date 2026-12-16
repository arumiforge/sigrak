import { useMemo } from 'react'
import { Link, usePage } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { PageHeader } from '~/components/patterns/page_header'
import { editorPropsOf, type EditorProps } from '~/components/settings_editor/settings_draft'
import { SettingsEditor } from '~/components/settings_editor/settings_editor'
import { Button } from '~/components/ui/button'
import { consoleContextOf, withContext } from '~/lib/console_context'
import { useT } from '~/lib/i18n'

/**
 * Konsol /pengaturan, the settings editor (RS-83 part a, admin-panel.md
 * §7 with the value states of §5, D-589) at the level of the console
 * context (Nasional, a Wilayah or a Sekolah). The editor body is shared
 * with the Pengaturan tab of a Sekolah (`SettingsEditor`); the draft
 * goes out for the context of the page.
 */
export default function ConsoleSettings(pageProps: EditorProps) {
  const t = useT()
  const { props } = usePage()
  const context = consoleContextOf(props as Record<string, unknown>)
  // Read again with fallbacks: a broken field is dropped, never drawn half.
  const editor = useMemo(
    () => editorPropsOf(pageProps as unknown as Record<string, unknown>),
    [pageProps]
  )

  return (
    <div>
      <PageHeader
        title={t('settings_editor.title')}
        description={t('settings_editor.intro', {
          context: context?.name || t(`settings_editor.levels.${editor.level}`),
        })}
        actions={
          <Button asChild variant="outline" size="sm">
            <Link href={withContext('/pengaturan/riwayat', context?.param ?? null)}>
              <Icon name="activity" size={16} />
              {t('settings_editor.history')}
            </Link>
          </Button>
        }
      />
      <SettingsEditor editor={editor} konteks={context?.param ?? null} />
    </div>
  )
}
