import { useState } from 'react'
import { Form } from '@inertiajs/react'
import { Icon } from '~/components/icon'
import { FormField, controlClass } from '~/components/patterns/form_field'
import { EmptyState } from '~/components/patterns/empty_state'
import { SelectField } from '~/components/section'
import { TextField } from '~/components/text_field'
import { Button } from '~/components/ui/button'
import { PhoneInput } from '~/components/ui/phone_input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '~/components/ui/tabs'
import { useT } from '~/lib/i18n'
import { cn } from '~/lib/utils'
import { UsernameField } from './username_field'
import type { CreationMethod, SchoolRole } from './types'

type RoleChoice = { options: readonly SchoolRole[]; defaultRole: SchoolRole }

/**
 * Making an account in one of the ways the school allows
 * (`accounts.creation_methods`, D-686): an email invitation, a WhatsApp
 * invitation link, or a username with an initial password the app
 * makes. Only the allowed ways are offered (a tab each, no tabs for one
 * way); none allowed shows how to change that. `base` is the page that
 * owns the routes (`/guru`, `/sekolah/{id}`): `{base}/undangan`,
 * `{base}/undangan-whatsapp`, `{base}/akun` and `{base}/nama-pengguna`.
 * The console passes `roles` (any role); Guru makes teachers only.
 * After a success the forms start empty again; the result (toast and
 * once-shown panel) comes from the page.
 */
export function AccountCreation({
  methods,
  base,
  roles,
  emailHint,
}: {
  methods: readonly CreationMethod[]
  base: string
  roles?: RoleChoice
  emailHint?: string
}) {
  const t = useT()
  const [method, setMethod] = useState<CreationMethod | undefined>(methods[0])
  const current = method && methods.includes(method) ? method : methods[0]

  if (!current) {
    return <EmptyState compact icon="lock" description={t('accounts.create.none_allowed')} />
  }

  return (
    <Tabs
      value={current}
      onValueChange={(next) => setMethod(next as CreationMethod)}
      data-page-create
    >
      {methods.length > 1 && (
        <TabsList
          aria-label={t('accounts.create.methods_label')}
          className={cn('mb-4 grid w-full', methods.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}
        >
          {methods.map((choice) => (
            <TabsTrigger
              key={choice}
              value={choice}
              className="px-2 text-center leading-tight whitespace-normal"
              data-testid={`method-${choice}`}
            >
              {t(`accounts.create.methods.${choice}`)}
            </TabsTrigger>
          ))}
        </TabsList>
      )}
      <TabsContent value="email_invitation">
        <EmailInvitationForm base={base} roles={roles} hint={emailHint} />
      </TabsContent>
      <TabsContent value="whatsapp_link">
        <WhatsAppLinkForm base={base} roles={roles} />
      </TabsContent>
      <TabsContent value="username_password">
        <UsernameAccountForm base={base} roles={roles} />
      </TabsContent>
    </Tabs>
  )
}

function Intro({ text }: { text: string }) {
  return <p className="text-sm text-muted-foreground">{text}</p>
}

function RoleSelect({ roles, error }: { roles?: RoleChoice; error?: string }) {
  const t = useT()
  if (!roles) return null
  return (
    <SelectField
      label={t('console.school.role_label')}
      name="role"
      defaultValue={roles.defaultRole}
      error={error}
      options={roles.options.map((role) => ({ value: role, label: t(`accounts.roles.${role}`) }))}
    />
  )
}

function EmailInvitationForm({
  base,
  roles,
  hint,
}: {
  base: string
  roles?: RoleChoice
  hint?: string
}) {
  const t = useT()
  return (
    <Form
      action={`${base}/undangan`}
      method="post"
      resetOnSuccess
      options={{ preserveScroll: true }}
      className="space-y-4"
    >
      {({ errors, processing }) => (
        <>
          <Intro text={t('accounts.create.email_intro')} />
          <TextField
            label={t('auth.fields.email')}
            name="email"
            type="email"
            inputMode="email"
            autoComplete="off"
            required
            hint={hint}
            error={errors.email}
          />
          <RoleSelect roles={roles} error={errors.role} />
          <Button type="submit" disabled={processing} className="w-full sm:w-auto">
            <Icon name="mail" />
            {processing ? t('accounts.teachers.inviting') : t('accounts.teachers.invite_action')}
          </Button>
        </>
      )}
    </Form>
  )
}

function WhatsAppLinkForm({ base, roles }: { base: string; roles?: RoleChoice }) {
  const t = useT()
  const [phone, setPhone] = useState('')
  const [round, setRound] = useState(0)

  return (
    <Form
      key={round}
      action={`${base}/undangan-whatsapp`}
      method="post"
      options={{ preserveScroll: true }}
      onSuccess={() => {
        setPhone('')
        setRound((value) => value + 1)
      }}
      className="space-y-4"
    >
      {({ errors, processing }) => (
        <>
          <Intro text={t('accounts.create.whatsapp_intro')} />
          <TextField
            label={t('auth.fields.name')}
            name="name"
            autoComplete="off"
            required
            minLength={2}
            maxLength={150}
            error={errors.name}
          />
          <FormField
            label={t('accounts.create.whatsapp_label')}
            hint={t('accounts.create.whatsapp_hint')}
            error={errors.whatsapp}
          >
            {(field) => (
              <PhoneInput
                {...field}
                name="whatsapp"
                required
                autoComplete="off"
                value={phone}
                onValueChange={setPhone}
              />
            )}
          </FormField>
          <RoleSelect roles={roles} error={errors.role} />
          <Button type="submit" disabled={processing} className="w-full sm:w-auto">
            <Icon name="whatsapp" />
            {processing
              ? t('accounts.create.whatsapp_processing')
              : t('accounts.create.whatsapp_action')}
          </Button>
        </>
      )}
    </Form>
  )
}

function UsernameAccountForm({ base, roles }: { base: string; roles?: RoleChoice }) {
  const t = useT()
  const [personName, setPersonName] = useState('')
  const [round, setRound] = useState(0)

  return (
    <Form
      key={round}
      action={`${base}/akun`}
      method="post"
      options={{ preserveScroll: true }}
      onSuccess={() => {
        setPersonName('')
        setRound((value) => value + 1)
      }}
      className="space-y-4"
    >
      {({ errors, processing }) => (
        <>
          <Intro text={t('accounts.create.username_intro')} />
          <TextField
            label={t('auth.fields.name')}
            name="name"
            autoComplete="off"
            required
            minLength={2}
            maxLength={150}
            value={personName}
            onChange={(event) => setPersonName(event.target.value)}
            error={errors.name}
          />
          <UsernameField
            endpoint={`${base}/nama-pengguna`}
            personName={personName}
            error={errors.username}
          />
          <FormField
            label={t('auth.fields.email')}
            optionalLabel={t('common.labels.optional')}
            hint={t('accounts.create.email_optional_hint')}
            error={errors.email}
          >
            {(field) => (
              <input
                {...field}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="off"
                maxLength={254}
                className={cn(controlClass, 'h-11')}
              />
            )}
          </FormField>
          <RoleSelect roles={roles} error={errors.role} />
          <Button type="submit" disabled={processing} className="w-full sm:w-auto">
            <Icon name="user-add" />
            {processing
              ? t('accounts.create.username_processing')
              : t('accounts.create.username_action')}
          </Button>
        </>
      )}
    </Form>
  )
}
