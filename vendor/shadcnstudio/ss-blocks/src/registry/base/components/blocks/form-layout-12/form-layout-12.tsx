'use client'

// React Imports
import { useMemo, useState, type ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import {
  EyeGlyph,
  SelectField,
  proBadgeClass,
  rowIcons,
  type RowIconName,
  ShieldGlyph,
  type SelectOption
} from '@/components/shadcn-studio/blocks/form-layout-12/auth-shared'
import EmailTab, { defaultEmail, type EmailSettings } from '@/components/shadcn-studio/blocks/form-layout-12/email-tab'
import PasskeysTab, {
  defaultPasskeys,
  type PasskeySettings
} from '@/components/shadcn-studio/blocks/form-layout-12/passkeys-tab'
import PasswordTab, {
  defaultPassword,
  type PasswordSettings
} from '@/components/shadcn-studio/blocks/form-layout-12/password-tab'
import PhoneTab, { defaultPhone, type PhoneSettings } from '@/components/shadcn-studio/blocks/form-layout-12/phone-tab'
import ProtectionTab, {
  defaultProtection,
  type ProtectionSettings,
  type SecurityCheck
} from '@/components/shadcn-studio/blocks/form-layout-12/protection-tab'
import UsernameTab, {
  defaultUsername,
  type UsernameSettings
} from '@/components/shadcn-studio/blocks/form-layout-12/username-tab'
import UserModelTab, {
  defaultUserModel,
  type UserModelSettings
} from '@/components/shadcn-studio/blocks/form-layout-12/user-model-tab'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TooltipProvider } from '@/components/ui/tooltip'

// Util Imports
import { cn } from '@/lib/utils'

type Environment = 'preview' | 'production'

type AuthSettings = {
  email: EmailSettings
  phone: PhoneSettings
  username: UsernameSettings
  password: PasswordSettings
  passkeys: PasskeySettings
  protection: ProtectionSettings
  userModel: UserModelSettings
}

type TabKey = keyof AuthSettings

const createDefaults = (): AuthSettings => ({
  email: defaultEmail,
  phone: defaultPhone,
  username: defaultUsername,
  password: defaultPassword,
  passkeys: defaultPasskeys,
  protection: defaultProtection,
  userModel: defaultUserModel
})

const environmentOptions: SelectOption[] = [
  { value: 'preview', label: 'Preview' },
  { value: 'production', label: 'Production' }
]

const environmentStyles: Record<Environment, { banner: string; label: string; message: string; icon: ReactNode }> = {
  preview: {
    banner: 'border-emerald-600/30 bg-emerald-600/10 dark:border-emerald-400/30 dark:bg-emerald-400/10',
    label: 'text-emerald-600 dark:text-emerald-400',
    message: 'Safe to experiment — live users are unaffected.',
    icon: <EyeGlyph className='size-4' />
  },
  production: {
    banner: 'border-amber-600/30 bg-amber-600/10  dark:border-amber-400/30 dark:bg-amber-400/10',
    label: 'text-amber-600 dark:text-amber-400',
    message: 'Changes affect live users.',
    icon: (
      <IconPlaceholder
        lucide='TriangleAlertIcon'
        tabler='IconAlertTriangle'
        hugeicons='Alert02Icon'
        phosphor='WarningIcon'
        remixicon='RiAlertLine'
        className='size-4'
      />
    )
  }
}

const tabs: { value: TabKey; label: string; icon: RowIconName; pro?: boolean }[] = [
  { value: 'email', label: 'Email', icon: 'mail' },
  { value: 'password', label: 'Password', icon: 'lock' },
  { value: 'username', label: 'Username', icon: 'user' },
  { value: 'passkeys', label: 'Passkeys', icon: 'fingerprint' },
  { value: 'phone', label: 'Phone', icon: 'phone' },
  { value: 'protection', label: 'Protection', icon: 'shield', pro: true },
  { value: 'userModel', label: 'User Model', icon: 'sliders' }
]

const getTabDot = (tab: TabKey, settings: AuthSettings) => {
  if (tab === 'email') return settings.email.signUp || settings.email.signIn ? 'bg-emerald-600' : null
  if (tab === 'phone') return settings.phone.enabled ? 'bg-emerald-600' : null
  if (tab === 'username') return settings.username.enabled ? 'bg-emerald-600' : null
  if (tab === 'password') return settings.password.enabled ? 'bg-emerald-600' : null
  if (tab === 'passkeys') return settings.passkeys.enabled ? 'bg-amber-600' : null

  return null
}

const getActiveMethods = (settings: AuthSettings) =>
  [
    { label: 'Email', active: settings.email.signUp || settings.email.signIn },
    { label: 'Phone', active: settings.phone.enabled },
    { label: 'Username', active: settings.username.enabled },
    { label: 'Password', active: settings.password.enabled },
    { label: 'Passkeys', active: settings.passkeys.enabled }
  ]
    .filter(method => method.active)
    .map(method => method.label)

const getSecurityChecks = (settings: AuthSettings): SecurityCheck[] => [
  { label: 'Passwords of 10+ characters', passed: !settings.password.enabled || settings.password.minLength >= 10 },
  { label: 'Breached passwords blocked', passed: !settings.password.enabled || settings.password.blockBreached },
  { label: 'Email verified at sign-up', passed: !settings.email.signUp || settings.email.verifyAtSignUp },
  { label: 'Bot protection enabled', passed: settings.protection.botProtection },
  { label: 'Account lockout enabled', passed: settings.protection.lockout },
  { label: 'Multi-factor authentication on', passed: settings.protection.mfa !== 'off' },
  { label: 'Passkeys available', passed: settings.passkeys.enabled },
  { label: 'New device alerts on', passed: settings.protection.alertNewDevice }
]

const FormLayout = () => {
  const [environment, setEnvironment] = useState<Environment>('preview')
  const [activeTab, setActiveTab] = useState<TabKey>('email')

  const [saved, setSaved] = useState<Record<Environment, AuthSettings>>(() => ({
    preview: createDefaults(),
    production: createDefaults()
  }))

  const [drafts, setDrafts] = useState<Record<Environment, AuthSettings>>(() => ({
    preview: createDefaults(),
    production: createDefaults()
  }))

  const [saving, setSaving] = useState(false)

  const settings = drafts[environment]
  const isDirty = JSON.stringify(drafts) !== JSON.stringify(saved)
  const environmentStyle = environmentStyles[environment]

  const hasActiveMethod = useMemo(() => getActiveMethods(settings).length > 0, [settings])
  const securityChecks = useMemo(() => getSecurityChecks(settings), [settings])

  const patchSection =
    <K extends TabKey>(key: K) =>
    (patch: Partial<AuthSettings[K]>) => {
      setDrafts(previous => ({
        ...previous,
        [environment]: { ...previous[environment], [key]: { ...previous[environment][key], ...patch } }
      }))
    }

  const handleDiscard = () => setDrafts(saved)

  const handleSave = () => {
    setSaving(true)

    setTimeout(() => {
      setSaved(drafts)
      setSaving(false)
    }, 700)
  }

  const onlyEmailSignUp = settings.email.signUp && !settings.phone.signUp && !settings.username.enabled

  return (
    <TooltipProvider>
      <div className='flex flex-col gap-6 sm:gap-8'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between'>
          <div className='flex flex-col gap-1.5'>
            <h2 className='flex items-center gap-2 text-2xl leading-tight font-semibold'>
              <ShieldGlyph className='size-6' />
              User Authentication
            </h2>
            <p className='text-muted-foreground'>Configure sign-up, sign-in, and protection rules.</p>
          </div>
          <SelectField
            ariaLabel='Environment'
            value={environment}
            onValueChange={value => setEnvironment(value as Environment)}
            options={environmentOptions}
            className='w-full sm:w-44'
          />
        </div>

        <Card
          className={cn(
            'flex-row flex-wrap items-center gap-x-3 gap-y-2 border px-4 py-3 text-sm shadow-none ring-0 transition-colors',
            environmentStyle.banner
          )}
        >
          <span className={cn('flex items-center gap-2 font-medium', environmentStyle.label)}>
            {environmentStyle.icon}
            {environment === 'production' ? 'Production' : 'Preview'}
          </span>
          <span className='text-muted-foreground'>{environmentStyle.message}</span>
          {!hasActiveMethod && <span className='text-destructive sm:ml-auto'>No sign-in method enabled</span>}
        </Card>

        <Tabs value={activeTab} onValueChange={value => setActiveTab(value as TabKey)} className='gap-6'>
          <TabsList className='h-10! w-full justify-start gap-1 overflow-x-auto border p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden'>
            {tabs.map(tab => {
              const dot = getTabDot(tab.value, settings)

              return (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className='h-auto flex-none gap-2 px-3 py-1 text-sm font-medium data-active:shadow-sm'
                >
                  {dot && <span className={cn('size-1.5 rounded-full', dot)} />}
                  {rowIcons[tab.icon]}
                  {tab.label}
                  {tab.pro && <Badge className={proBadgeClass}>Pro</Badge>}
                </TabsTrigger>
              )
            })}
          </TabsList>

          <TabsContent value='email'>
            <EmailTab value={settings.email} onChange={patchSection('email')} lockRequired={onlyEmailSignUp} />
          </TabsContent>
          <TabsContent value='password'>
            <PasswordTab value={settings.password} onChange={patchSection('password')} />
          </TabsContent>
          <TabsContent value='username'>
            <UsernameTab value={settings.username} onChange={patchSection('username')} />
          </TabsContent>
          <TabsContent value='passkeys'>
            <PasskeysTab value={settings.passkeys} onChange={patchSection('passkeys')} />
          </TabsContent>
          <TabsContent value='phone'>
            <PhoneTab value={settings.phone} onChange={patchSection('phone')} />
          </TabsContent>
          <TabsContent value='protection'>
            <ProtectionTab value={settings.protection} onChange={patchSection('protection')} checks={securityChecks} />
          </TabsContent>
          <TabsContent value='userModel'>
            <UserModelTab value={settings.userModel} onChange={patchSection('userModel')} />
          </TabsContent>
        </Tabs>

        <div className='flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between'>
          <p className='text-muted-foreground text-sm' aria-live='polite'>
            {isDirty ? 'You have unsaved changes.' : 'All changes are saved.'}
          </p>
          <div className='flex flex-col-reverse gap-2 sm:flex-row'>
            <Button variant='outline' onClick={handleDiscard} disabled={!isDirty || saving}>
              Discard
            </Button>
            <Button onClick={handleSave} disabled={!isDirty || saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </div>
      </div>
    </TooltipProvider>
  )
}

export default FormLayout
