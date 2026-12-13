import app from '@adonisjs/core/services/app'
import { configProvider } from '@adonisjs/core'
import { defineConfig, formatters, loaders } from '@adonisjs/i18n'
import type { LoaderFactory } from '@adonisjs/i18n/types'
import { aliasSettingLabels } from '#configuration/labels'

const files = loaders.fs({
  location: app.languageFilesPath(),
})

/**
 * The fs loader, with the setting labels of
 * `resources/lang/<locale>/setting_labels/<registry file>.json` served
 * as `settings.<key>.label` / `.help` (app/configuration/labels.ts).
 */
const filesWithSettingLabels = configProvider.create<LoaderFactory>(async (resolver) => {
  const factory = await files.resolver(resolver)
  return (config) => {
    const loader = factory(config)
    return { load: async () => aliasSettingLabels(await loader.load()) }
  }
})

/**
 * UI copy is Indonesian and lives in resources/lang/id/*.json with
 * English keys (CLAUDE.md language policy).
 */
const i18nConfig = defineConfig({
  defaultLocale: 'id',
  supportedLocales: ['id'],
  formatter: formatters.icu(),

  loaders: [filesWithSettingLabels],
})

export default i18nConfig
