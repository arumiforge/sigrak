import { useState } from 'react'
import { Form, Head, Link, usePage } from '@inertiajs/react'
import { TextField } from '~/components/text_field'
import { PasswordField } from '~/components/password_field'
import { SignOutButton } from '~/components/sign_out_button'
import { Button } from '~/components/ui/button'
import { TurnstileWidget } from '~/components/turnstile_widget'
import type { MembershipRole } from '~/components/accounts/types'
import { UsernameField } from '~/components/accounts/username_field'
import { useT } from '~/lib/i18n'
import { usePasswordHint } from '~/lib/password_hint'

type Props = {
  /** Null for an unknown, used or expired link (one neutral page). */
  invitation: {
    /** `whatsapp`: a link the operator sent by WhatsApp (D-688); it has no email. */
    channel: 'email' | 'whatsapp'
    mode: 'new_account' | 'sign_in' | 'join' | 'other_account' | 'new_username'
    email: string | null
    schoolName: string
    role: MembershipRole
    /** The name the operator typed for a WhatsApp link. */
    name: string | null
    /** A free username for `name` (mode `new_username`). */
    suggestedUsername: string | null
    /**
     * Mode `join` on a WhatsApp link: the account signed in on this
     * device, as its name with the username or email in brackets, so
     * the person sees which account joins.
     */
    signedInAs?: string | null
    /**
     * False when the signed-in account may not spend this WhatsApp link
     * (it made the invitation or is already active in the school): the
     * page says so instead of offering to join.
     */
    mayJoin?: boolean
  } | null
  /** Cloudflare Turnstile on the forms without a session while it is on (D-504). */
  turnstile?: { siteKey: string } | null
}

/**
 * /undangan/{token} (D-182, D-459, D-688): accept an invitation with a
 * new account, with the existing account of the invited email (it keeps
 * its documents), or with the open session of that account. A WhatsApp
 * link has no email: the person picks a username (suggested from the
 * name, checked while typing) and a password, or joins with the account
 * signed in on this device.
 */
export default function Invitation({ invitation, turnstile = null }: Props) {
  const t = useT()
  const passwordHint = usePasswordHint()
  const { url } = usePage()

  if (!invitation) {
    return (
      <>
        <Head title={t('accounts.invitation.invalid_title')} />
        <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
          {t('accounts.invitation.invalid_title')}
        </h1>
        <p className="mt-2 text-muted-foreground">{t('accounts.invitation.invalid_body')}</p>
        <Button asChild variant="outline" className="mt-6 w-full">
          <Link href="/masuk">{t('accounts.invitation.to_login')}</Link>
        </Button>
      </>
    )
  }

  const { mode, email, schoolName, role, channel } = invitation
  const values = {
    school: schoolName,
    role: t(`accounts.roles.${role}`).toLowerCase(),
    email: email ?? '',
    name: invitation.name ?? '',
    account: invitation.signedInAs ?? '',
  }
  const whatsapp = channel === 'whatsapp'

  return (
    <>
      <Head title={t('accounts.invitation.title')} />
      <h1 className="text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
        {t('accounts.invitation.title')}
      </h1>
      <p className="mt-2 text-lg">{t('accounts.invitation.intro', values)}</p>
      {(whatsapp ? invitation.name : email) && (
        <p className="mt-1 text-sm text-muted-foreground">
          {whatsapp
            ? t('accounts.invitation.for_name', values)
            : t('accounts.invitation.for_email', values)}
        </p>
      )}

      {mode === 'other_account' ? (
        <div className="mt-6 space-y-4">
          <p>{t('accounts.invitation.other_account_body', values)}</p>
          <SignOutButton />
        </div>
      ) : mode === 'join' && invitation.mayJoin === false ? (
        <p className="mt-6">{t('accounts.invitation.already_member')}</p>
      ) : (
        <Form
          action={url}
          method="post"
          resetOnError={['password', 'password_confirmation']}
          className="mt-6 space-y-4"
        >
          {({ errors, processing }) => (
            <>
              {mode === 'new_username' && (
                <NewUsernameFields
                  endpoint={`${url.split('?')[0]}/nama-pengguna`}
                  initialName={invitation.name ?? ''}
                  suggestedUsername={invitation.suggestedUsername}
                  errors={errors}
                />
              )}
              {mode === 'new_account' && (
                <>
                  <p>{t('accounts.invitation.new_account')}</p>
                  <input
                    type="email"
                    name="username"
                    value={email ?? ''}
                    autoComplete="username"
                    readOnly
                    hidden
                  />
                  <TextField
                    label={t('auth.fields.name')}
                    name="name"
                    autoComplete="name"
                    required
                    autoFocus
                    error={errors.name}
                  />
                  <PasswordField
                    label={t('auth.fields.password')}
                    name="password"
                    autoComplete="new-password"
                    required
                    hint={passwordHint}
                    error={errors.password}
                  />
                  <PasswordField
                    label={t('auth.fields.password_confirmation')}
                    name="password_confirmation"
                    autoComplete="new-password"
                    required
                    error={errors.password_confirmation}
                  />
                </>
              )}
              {mode === 'sign_in' && (
                <>
                  <p>{t('accounts.invitation.sign_in')}</p>
                  <TextField
                    label={t('auth.fields.email')}
                    name="username"
                    type="email"
                    value={email ?? ''}
                    autoComplete="username"
                    readOnly
                  />
                  <PasswordField
                    label={t('auth.fields.password')}
                    name="password"
                    autoComplete="current-password"
                    required
                    autoFocus
                    error={errors.password}
                  />
                </>
              )}
              {mode === 'join' && (
                <p>
                  {!whatsapp
                    ? t('accounts.invitation.join', values)
                    : invitation.signedInAs
                      ? t('accounts.invitation.join_whatsapp', values)
                      : t('accounts.invitation.join_whatsapp_unknown', values)}
                </p>
              )}
              {mode !== 'join' && <TurnstileWidget widget={turnstile} error={errors.turnstile} />}

              <Button type="submit" className="w-full" disabled={processing}>
                {processing
                  ? t('accounts.invitation.accepting')
                  : mode === 'join'
                    ? t('accounts.invitation.join_action')
                    : t('accounts.invitation.accept')}
              </Button>
            </>
          )}
        </Form>
      )}

      {mode === 'join' && whatsapp && (
        <div className="mt-6 space-y-3 border-t pt-4 text-sm">
          <p className="text-muted-foreground">{t('accounts.invitation.join_whatsapp_other')}</p>
          <SignOutButton />
        </div>
      )}

      {mode === 'sign_in' && (
        <p className="mt-6 text-sm">
          <Link href="/lupa-kata-sandi" className="font-semibold text-primary underline">
            {t('auth.links.forgot_password')}
          </Link>
        </p>
      )}
    </>
  )
}

/**
 * A WhatsApp link (D-688): the name the operator typed (editable), a
 * username suggested from it and checked while typing, and a password.
 */
function NewUsernameFields({
  endpoint,
  initialName,
  suggestedUsername,
  errors,
}: {
  endpoint: string
  initialName: string
  suggestedUsername: string | null
  errors: Partial<Record<string, string>>
}) {
  const t = useT()
  const passwordHint = usePasswordHint()
  const [name, setName] = useState(initialName)

  return (
    <>
      <p>{t('accounts.invitation.new_username')}</p>
      <TextField
        label={t('auth.fields.name')}
        name="name"
        autoComplete="name"
        required
        value={name}
        onChange={(event) => setName(event.target.value)}
        error={errors.name}
      />
      <UsernameField
        endpoint={endpoint}
        personName={name}
        initial={suggestedUsername}
        autoComplete="username"
        error={errors.username}
      />
      <PasswordField
        label={t('auth.fields.password')}
        name="password"
        autoComplete="new-password"
        required
        hint={passwordHint}
        error={errors.password}
      />
      <PasswordField
        label={t('auth.fields.password_confirmation')}
        name="password_confirmation"
        autoComplete="new-password"
        required
        error={errors.password_confirmation}
      />
    </>
  )
}
