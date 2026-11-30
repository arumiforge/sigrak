import { Form } from '@inertiajs/react'
import { ConfirmAction } from '~/components/patterns/confirm_dialog'
import { EmptyState } from '~/components/patterns/empty_state'
import { PageHeader } from '~/components/patterns/page_header'
import { StatusChip } from '~/components/patterns/status_chip'
import { Section } from '~/components/section'
import { SettingsTabs } from '~/components/settings_tabs'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { RegionScopePicker } from '~/components/early_access/region_scope_picker'
import { useRegionLabel, type RegionOption } from '~/components/publishing/target_editor'
import { useT } from '~/lib/i18n'

type Role = 'principal' | 'operator' | 'teacher' | 'supervisor'

type CommunityLink = {
  id: number
  label: string
  url: string
  audienceRoles: Role[]
  region: RegionOption | null
  sortOrder: number
  active: boolean
}

type Props = {
  roles: Role[]
  links: CommunityLink[]
  /** Koordinator wilayah: only WhatsApp groups of the regions they cover (D-504). */
  scoped: boolean
}

const BASE = '/pengaturan/tautan-komunitas'

/**
 * Konsol /pengaturan/tautan-komunitas (D-502, D-504): SIGRAK community
 * links (the main channel, WhatsApp groups per region or role, other
 * https links), shown in the app's Akun page to signed-in users whose
 * role and school region match. Admin manages every link; a Koordinator
 * wilayah sees and manages only the WhatsApp groups of their regions,
 * so the form asks for a region inside their scope. Every change is
 * logged.
 */
export default function ConsoleCommunityLinks({ roles, links, scoped }: Props) {
  const t = useT()
  const regionLabel = useRegionLabel()

  return (
    <>
      <PageHeader title={t('early_access.community.title')}>
        <p className="mt-1 max-w-2xl text-muted-foreground">
          {scoped ? t('early_access.community.intro_scoped') : t('early_access.community.intro')}
        </p>
      </PageHeader>
      <SettingsTabs />

      <div className="grid gap-4 lg:grid-cols-[24rem_minmax(0,1fr)]">
        <Section title={t('early_access.community.form_title')}>
          <LinkForm action={BASE} roles={roles} link={null} scoped={scoped} />
        </Section>

        <Section title={t('early_access.community.list_title')}>
          {links.length === 0 ? (
            <EmptyState
              compact
              icon="users"
              description={
                scoped
                  ? t('early_access.community.empty_scoped')
                  : t('early_access.community.empty')
              }
            />
          ) : (
            <ul className="divide-y">
              {links.map((link) => (
                <li key={link.id} className="space-y-2 py-3 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold break-words">{link.label}</span>
                        <StatusChip tone={link.active ? 'success' : 'neutral'}>
                          {link.active
                            ? t('early_access.community.shown')
                            : t('early_access.community.hidden')}
                        </StatusChip>
                      </p>
                      <p className="text-sm break-all text-muted-foreground">{link.url}</p>
                      <p className="text-sm">
                        {link.audienceRoles.length === 0
                          ? t('early_access.community.all_roles')
                          : link.audienceRoles
                              .map((role) => t(`early_access.community.role_names.${role}`))
                              .join(', ')}
                        {' · '}
                        {link.region
                          ? regionLabel(link.region)
                          : t('early_access.community.all_regions')}
                        {' · '}
                        {t('early_access.community.order', { order: link.sortOrder })}
                      </p>
                    </div>
                    <ConfirmAction
                      action={`${BASE}/${link.id}/hapus`}
                      label={t('early_access.community.delete')}
                      variant="ghost"
                      size="sm"
                      title={t('early_access.community.delete_title')}
                      description={t('early_access.community.delete_body', {
                        label: link.label,
                      })}
                      confirmLabel={t('early_access.community.delete_confirm')}
                    />
                  </div>
                  <details className="rounded-md border bg-background">
                    <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold text-primary">
                      {t('early_access.community.edit')}
                    </summary>
                    <div className="border-t p-3">
                      <LinkForm
                        action={`${BASE}/${link.id}`}
                        roles={roles}
                        link={link}
                        scoped={scoped}
                      />
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>
    </>
  )
}

/** One link's fields: new (link null) or an existing one. */
function LinkForm({
  action,
  roles,
  link,
  scoped,
}: {
  action: string
  roles: Role[]
  link: CommunityLink | null
  scoped: boolean
}) {
  const t = useT()
  return (
    <Form
      action={action}
      method="post"
      options={{ preserveScroll: true }}
      resetOnSuccess={link === null}
      className="space-y-4"
    >
      {({ errors, processing }) => (
        <>
          <TextField
            label={t('early_access.community.label')}
            name="label"
            defaultValue={link?.label ?? ''}
            maxLength={100}
            required
            hint={t('early_access.community.label_hint')}
            error={errors.label}
          />
          <TextField
            label={t('early_access.community.url')}
            name="url"
            type="url"
            inputMode="url"
            defaultValue={link?.url ?? ''}
            maxLength={500}
            spellCheck={false}
            required
            placeholder={scoped ? 'https://chat.whatsapp.com/…' : undefined}
            hint={
              scoped
                ? t('early_access.community.url_hint_scoped')
                : t('early_access.community.url_hint')
            }
            error={errors.url}
          />
          <fieldset className="space-y-1">
            <legend className="text-sm font-semibold">{t('early_access.community.roles')}</legend>
            <p className="text-xs text-muted-foreground">
              {t('early_access.community.roles_hint')}
            </p>
            <div className="grid gap-1 sm:grid-cols-2">
              {roles.map((role) => (
                <label key={role} className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    name="audience_roles[]"
                    value={role}
                    defaultChecked={link?.audienceRoles.includes(role) ?? false}
                    className="size-5 accent-primary"
                  />
                  {t(`early_access.community.role_names.${role}`)}
                </label>
              ))}
            </div>
            {errors.audience_roles && (
              <p className="text-sm font-medium text-destructive">{errors.audience_roles}</p>
            )}
          </fieldset>
          <RegionScopePicker
            searchUrl={`${BASE}/wilayah`}
            label={t('early_access.community.region')}
            hint={
              scoped
                ? t('early_access.community.region_hint_scoped')
                : t('early_access.community.region_hint')
            }
            allowAll={!scoped}
            initial={link?.region ?? null}
            error={errors.region_id}
          />
          <TextField
            label={t('early_access.community.sort_order')}
            name="sort_order"
            type="number"
            inputMode="numeric"
            min={0}
            max={9999}
            defaultValue={link?.sortOrder ?? 0}
            hint={t('early_access.community.sort_order_hint')}
            error={errors.sort_order}
          />
          <label className="flex min-h-11 items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="active"
              value="on"
              defaultChecked={link?.active ?? true}
              className="size-5 accent-primary"
            />
            {t('early_access.community.active')}
          </label>
          <Button type="submit" disabled={processing}>
            {link
              ? t('early_access.community.submit_edit')
              : t('early_access.community.submit_new')}
          </Button>
        </>
      )}
    </Form>
  )
}
