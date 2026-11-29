'use client'

// React Imports
import { useEffect, useId, useMemo, useState, type FormEvent } from 'react'

// Third-party Imports
import { z } from 'zod'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor
} from '@/components/ui/combobox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

type KeyStatus = 'Active' | 'Rotating' | 'Restricted'
type ExpirationValue = '30' | '90' | '365' | 'never'

type ApiKeyRecord = {
  id: string
  name: string
  status: KeyStatus
  tags: string[]
  prefix: string
  secret: string
  manageable: boolean
  revealed: boolean
  lastUsedLabel: string
  expiresLabel: string
}

const stackConfigs = [
  {
    value: 'nextjs',
    label: 'Next.js',
    publicPrefix: 'NEXT_PUBLIC_',
    helper: 'App Router, route handlers, and server actions.',
    icon: (
      <IconPlaceholder
        lucide='TerminalIcon'
        tabler='IconTerminal'
        hugeicons='ComputerTerminal01Icon'
        phosphor='TerminalIcon'
        remixicon='RiTerminalLine'
        className='text-muted-foreground size-4 shrink-0'
      />
    )
  },
  {
    value: 'nuxt',
    label: 'Nuxt',
    publicPrefix: 'NUXT_PUBLIC_',
    helper: 'Nitro server routes and composables.',
    icon: (
      <IconPlaceholder
        lucide='CloudIcon'
        tabler='IconCloud'
        hugeicons='CloudIcon'
        phosphor='CloudIcon'
        remixicon='RiCloudLine'
        className='text-muted-foreground size-4 shrink-0'
      />
    )
  },
  {
    value: 'vite',
    label: 'Vite',
    publicPrefix: 'VITE_',
    helper: 'Client-side SPA bundled with Vite.',
    icon: (
      <IconPlaceholder
        lucide='CpuIcon'
        tabler='IconCpu'
        hugeicons='CpuIcon'
        phosphor='CpuIcon'
        remixicon='RiCpuLine'
        className='text-muted-foreground size-4 shrink-0'
      />
    )
  },
  {
    value: 'remix',
    label: 'Remix',
    publicPrefix: '',
    helper: 'Loaders, actions, and server-only modules.',
    icon: (
      <IconPlaceholder
        lucide='DatabaseIcon'
        tabler='IconDatabase'
        hugeicons='DatabaseIcon'
        phosphor='DatabaseIcon'
        remixicon='RiDatabase2Line'
        className='text-muted-foreground size-4 shrink-0'
      />
    )
  },
  {
    value: 'node',
    label: 'Node.js',
    publicPrefix: '',
    helper: 'Backend services and worker scripts.',
    icon: (
      <IconPlaceholder
        lucide='ServerIcon'
        tabler='IconServer'
        hugeicons='ServerStackIcon'
        phosphor='HardDrivesIcon'
        remixicon='RiServerLine'
        className='text-muted-foreground size-4 shrink-0'
      />
    )
  }
] as const

type StackValue = (typeof stackConfigs)[number]['value']

const environmentConfigs = [
  { value: 'Production', helper: 'Live traffic and real customers.' },
  { value: 'Preview', helper: 'Pre-release integration testing.' },
  { value: 'Development', helper: 'Local development and testing.' }
] as const

type EnvironmentValue = (typeof environmentConfigs)[number]['value']

const expirationOptions: { value: ExpirationValue; label: string }[] = [
  { value: '30', label: '30 days' },
  { value: '90', label: '90 days' },
  { value: '365', label: '1 year' },
  { value: 'never', label: 'Never' }
]

const expirationLabels: Record<ExpirationValue, string> = {
  '30': 'Expires in 30 days',
  '90': 'Expires in 90 days',
  '365': 'Expires in 1 year',
  never: 'Never expires'
}

const scopePermissions = [
  { value: 'read:users', label: 'Read users' },
  { value: 'write:users', label: 'Write users' },
  { value: 'read:billing', label: 'Read billing' },
  { value: 'write:billing', label: 'Write billing' },
  { value: 'send:events', label: 'Send events' },
  { value: 'verify:hooks', label: 'Verify hooks' }
] as const

const ownerPool = [
  { id: 'owner-1', name: 'Mira Stone', avatar: 74 },
  { id: 'owner-2', name: 'Leo Grant', avatar: 75 },
  { id: 'owner-3', name: 'Ava Whitfield', avatar: 78 },
  { id: 'owner-4', name: 'Noah Park', avatar: 81 },
  { id: 'owner-5', name: 'Ivy Chen', avatar: 84 },
  { id: 'owner-6', name: 'Omar Reyes', avatar: 87 },
  { id: 'owner-7', name: 'Zara Malik', avatar: 90 },
  { id: 'owner-8', name: 'Felix Turner', avatar: 93 }
] as const

const ownerAvatarUrl = (avatar: number) =>
  `https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-${avatar}.png?width=64&format=auto`

const statusStyles: Record<KeyStatus, string> = {
  Active: 'bg-emerald-600/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400',
  Rotating: 'bg-amber-600/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400',
  Restricted: 'bg-destructive/10 text-destructive dark:bg-destructive/20'
}

type DerivedKeyType = 'secret' | 'restricted'

const keyTypeConfig: Record<DerivedKeyType, { label: string; prefix: string }> = {
  secret: { label: 'Secret', prefix: 'sk_live_' },
  restricted: { label: 'Restricted', prefix: 'rk_live_' }
}

const deriveKeyType = (scopes: string[]): DerivedKeyType =>
  scopes.some(scope => scope.startsWith('write:')) ? 'secret' : 'restricted'

const createKeySchema = z.object({
  name: z.string().trim().min(2, 'Enter a name with at least 2 characters.'),
  stack: z.enum(['nextjs', 'nuxt', 'vite', 'remix', 'node']),
  environment: z.enum(['Production', 'Preview', 'Development']),
  expiration: z.enum(['30', '90', '365', 'never']),
  ownerIds: z.array(z.string()).min(1, 'Assign at least one owner.'),
  scopes: z.array(z.string()).min(1, 'Select at least one scope.')
})

type CreateKeyValues = z.infer<typeof createKeySchema>

const defaultCreateValues: CreateKeyValues = {
  name: '',
  stack: 'nextjs',
  environment: 'Production',
  expiration: '90',
  ownerIds: [],
  scopes: []
}

const secretCharset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'

const generateSecret = (length = 24) =>
  Array.from({ length }, () => secretCharset[Math.floor(Math.random() * secretCharset.length)]).join('')

const maskedValue = () => '•'.repeat(28)

const displayValue = (key: ApiKeyRecord) => (key.revealed ? `${key.prefix}${key.secret}` : maskedValue())

const initialKeys: ApiKeyRecord[] = [
  {
    id: 'browser-publishable',
    name: 'Browser publishable key',
    status: 'Active',
    tags: ['Frontend Platform', 'Production', 'Next.js'],
    prefix: 'pk_live_',
    secret: 'ui7xM9QeRtY6uI0pQd2a',
    manageable: false,
    revealed: false,
    lastUsedLabel: '4m ago',
    expiresLabel: 'Never expires'
  },
  {
    id: 'webhook-verifier',
    name: 'Webhook verifier',
    status: 'Restricted',
    tags: ['Integrations', 'Production', 'Webhooks'],
    prefix: 'rk_live_wh_',
    secret: 'wh4Q9xM2pL7tF3vR8nZcY1mB',
    manageable: true,
    revealed: false,
    lastUsedLabel: '2h ago',
    expiresLabel: 'Expires in 18 days'
  },
  {
    id: 'usage-sync-worker',
    name: 'Usage sync worker',
    status: 'Rotating',
    tags: ['Data Jobs', 'Production', 'Python'],
    prefix: 'sk_live_worker_',
    secret: 'wK7pL2xQ9mF4tR8vB1nZcY6e',
    manageable: true,
    revealed: false,
    lastUsedLabel: '22m ago',
    expiresLabel: 'Expires in 6 days'
  }
]

const CopyGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CopyIcon'
    tabler='IconCopy'
    hugeicons='CopyIcon'
    phosphor='CopyIcon'
    remixicon='RiFileCopyLine'
    className={className}
  />
)

const CheckGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='CheckIcon'
    tabler='IconCheck'
    hugeicons='Tick02Icon'
    phosphor='CheckIcon'
    remixicon='RiCheckLine'
    className={className}
  />
)

const EyeGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='EyeIcon'
    tabler='IconEye'
    hugeicons='ViewIcon'
    phosphor='EyeIcon'
    remixicon='RiEyeLine'
    className={className}
  />
)

const EyeOffGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='EyeOffIcon'
    tabler='IconEyeOff'
    hugeicons='ViewOffSlashIcon'
    phosphor='EyeSlashIcon'
    remixicon='RiEyeOffLine'
    className={className}
  />
)

const RotateGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='RefreshCwIcon'
    tabler='IconRefresh'
    hugeicons='RefreshIcon'
    phosphor='ArrowsClockwiseIcon'
    remixicon='RiRefreshLine'
    className={className}
  />
)

const TrashGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='Trash2Icon'
    tabler='IconTrash'
    hugeicons='Delete02Icon'
    phosphor='TrashIcon'
    remixicon='RiDeleteBinLine'
    className={className}
  />
)

const ClockGlyph = ({ className }: { className?: string }) => (
  <IconPlaceholder
    lucide='ClockIcon'
    tabler='IconClock'
    hugeicons='Clock01Icon'
    phosphor='ClockIcon'
    remixicon='RiTimeLine'
    className={className}
  />
)

const FormLayout = () => {
  const id = useId()
  const ownersAnchor = useComboboxAnchor()
  const [keys, setKeys] = useState<ApiKeyRecord[]>(initialKeys)
  const [stack, setStack] = useState<StackValue>('nextjs')
  const [envCopied, setEnvCopied] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [rotatingId, setRotatingId] = useState<string | null>(null)
  const [justRotatedId, setJustRotatedId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ApiKeyRecord | null>(null)
  const [createOpen, setCreateOpen] = useState(false)
  const [createValues, setCreateValues] = useState<CreateKeyValues>(defaultCreateValues)
  const [createErrors, setCreateErrors] = useState<Partial<Record<keyof CreateKeyValues, string>>>({})
  const [bannerDismissed, setBannerDismissed] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  const publishableKey = keys.find(key => !key.manageable) ?? keys[0]
  const secretKey = keys.find(key => key.prefix.startsWith('sk_')) ?? keys.find(key => key.manageable) ?? keys[0]

  const envLines = useMemo(() => {
    const publicPrefix = stackConfigs.find(config => config.value === stack)?.publicPrefix ?? ''

    return [
      {
        keyId: publishableKey.id,
        name: `${publicPrefix}APP_PUBLISHABLE_KEY`,
        display: displayValue(publishableKey),
        copyValue: `${publishableKey.prefix}${publishableKey.secret}`,
        masked: !publishableKey.revealed
      },
      {
        keyId: secretKey.id,
        name: 'APP_SECRET_KEY',
        display: displayValue(secretKey),
        copyValue: `${secretKey.prefix}${secretKey.secret}`,
        masked: !secretKey.revealed
      },
      {
        keyId: null,
        name: 'APP_API_URL',
        display: 'https://api.shadcnstudio.dev/v1',
        copyValue: 'https://api.shadcnstudio.dev/v1',
        masked: false
      }
    ]
  }, [stack, publishableKey, secretKey])

  useEffect(() => {
    if (!envCopied) return
    const timeout = window.setTimeout(() => setEnvCopied(false), 2000)

    return () => window.clearTimeout(timeout)
  }, [envCopied])

  useEffect(() => {
    if (!copiedId) return
    const timeout = window.setTimeout(() => setCopiedId(null), 2000)

    return () => window.clearTimeout(timeout)
  }, [copiedId])

  useEffect(() => {
    if (!rotatingId) return

    const timeout = window.setTimeout(() => {
      setKeys(current =>
        current.map(key => (key.id === rotatingId ? { ...key, secret: generateSecret(), revealed: false } : key))
      )
      setJustRotatedId(rotatingId)
      setRotatingId(null)
      setAnnouncement('New secret generated. Update your environment and redeploy.')
    }, 600)

    return () => window.clearTimeout(timeout)
  }, [rotatingId])

  useEffect(() => {
    if (!justRotatedId) return
    const timeout = window.setTimeout(() => setJustRotatedId(null), 2500)

    return () => window.clearTimeout(timeout)
  }, [justRotatedId])

  const copyEnvBlock = async () => {
    const text = envLines.map(line => `${line.name}=${line.copyValue}`).join('\n')

    try {
      await navigator.clipboard.writeText(text)
      setEnvCopied(true)
      setAnnouncement('Environment block copied to clipboard.')
    } catch {
      setAnnouncement('Unable to copy. Select the block and copy it manually.')
    }
  }

  const copyKeyValue = async (key: ApiKeyRecord) => {
    try {
      await navigator.clipboard.writeText(`${key.prefix}${key.secret}`)
      setCopiedId(key.id)
      setAnnouncement(`${key.name} copied to clipboard.`)
    } catch {
      setAnnouncement('Unable to copy. Select the key and copy it manually.')
    }
  }

  const toggleReveal = (keyId: string) => {
    setKeys(current => current.map(key => (key.id === keyId ? { ...key, revealed: !key.revealed } : key)))
  }

  const confirmDelete = () => {
    if (!deleteTarget) return
    setKeys(current => current.filter(key => key.id !== deleteTarget.id))
    setAnnouncement(`${deleteTarget.name} revoked and removed.`)
    setDeleteTarget(null)
  }

  const updateCreateField = <K extends keyof CreateKeyValues>(field: K, value: CreateKeyValues[K]) => {
    setCreateValues(current => ({ ...current, [field]: value }))
    setCreateErrors(current => ({ ...current, [field]: undefined }))
  }

  const toggleScope = (scope: string, checked: boolean) => {
    updateCreateField(
      'scopes',
      checked ? [...createValues.scopes, scope] : createValues.scopes.filter(value => value !== scope)
    )
  }

  const closeCreateDialog = (open: boolean) => {
    setCreateOpen(open)

    if (!open) {
      setCreateValues(defaultCreateValues)
      setCreateErrors({})
    }
  }

  const handleCreateSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    const result = createKeySchema.safeParse(createValues)

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof CreateKeyValues, string>> = {}

      result.error.issues.forEach(issue => {
        const field = issue.path[0] as keyof CreateKeyValues

        fieldErrors[field] = issue.message
      })
      setCreateErrors(fieldErrors)

      return
    }

    const stackLabel = stackConfigs.find(config => config.value === result.data.stack)?.label ?? result.data.stack
    const keyType = deriveKeyType(result.data.scopes)
    const config = keyTypeConfig[keyType]

    const newKey: ApiKeyRecord = {
      id: `key-${Date.now()}`,
      name: result.data.name.trim(),
      status: 'Active',
      tags: [stackLabel, result.data.environment, config.label],
      prefix: config.prefix,
      secret: generateSecret(),
      manageable: true,
      revealed: true,
      lastUsedLabel: 'Never used',
      expiresLabel: expirationLabels[result.data.expiration]
    }

    setKeys(current => [newKey, ...current])
    closeCreateDialog(false)
    setAnnouncement(`${newKey.name} created. Copy the secret now — it won't be shown in full again.`)
  }

  return (
    <TooltipProvider>
      <Card
        className='bg-muted/50 mx-auto w-full max-w-3xl gap-0 border py-0 shadow-none ring-0'
        aria-labelledby={`${id}-title`}
      >
        <CardHeader className='flex flex-wrap items-start justify-between gap-3 p-4 sm:px-6'>
          <div className='space-y-1'>
            <h2 id={`${id}-title`} className='flex items-center gap-2.5 text-lg font-semibold'>
              <span className='bg-primary/10 text-primary flex size-8 items-center justify-center rounded-lg'>
                <IconPlaceholder
                  lucide='KeyRoundIcon'
                  tabler='IconKey'
                  hugeicons='Key01Icon'
                  phosphor='KeyIcon'
                  remixicon='RiKey2Line'
                  className='size-4'
                />
              </span>
              API Keys
            </h2>
            <p className='text-muted-foreground text-sm'>Manage credentials and copy stack-ready environment values.</p>
          </div>
          <div className='flex items-center gap-3'>
            <span className='text-muted-foreground text-sm'>
              {keys.length} {keys.length === 1 ? 'key' : 'keys'}
            </span>
            <Button type='button' size='sm' onClick={() => setCreateOpen(true)} className='gap-1.5'>
              <IconPlaceholder
                lucide='PlusIcon'
                tabler='IconPlus'
                hugeicons='PlusSignIcon'
                phosphor='PlusIcon'
                remixicon='RiAddLine'
                className='size-4'
              />
              Create Key
            </Button>
          </div>
        </CardHeader>

        <CardContent className='gap-0 space-y-3 px-3 pb-3 sm:px-4'>
          <Card className='bg-background gap-3 border p-4 shadow-none ring-0'>
            <CardHeader className='flex flex-wrap items-center justify-between gap-3 px-0'>
              <div className='space-y-1'>
                <h3 className='text-sm font-semibold'>Quick Copy</h3>
                <p className='text-muted-foreground text-sm'>Choose a stack and paste the environment block.</p>
              </div>
              <ButtonGroup>
                <Select
                  items={stackConfigs.map(config => ({ value: config.value, label: config.label }))}
                  value={stack}
                  onValueChange={value => {
                    if (value) setStack(value as StackValue)
                  }}
                >
                  <SelectTrigger className='h-9! w-36 gap-2 px-3 text-sm'>
                    <span className='flex min-w-0 items-center gap-2'>
                      {stackConfigs.find(config => config.value === stack)?.icon ?? stackConfigs[0].icon}
                      <SelectValue />
                    </span>
                  </SelectTrigger>
                  <SelectContent className='border-input min-w-0 border ring-0'>
                    <SelectGroup className='p-1'>
                      {stackConfigs.map(config => (
                        <SelectItem
                          key={config.value}
                          value={config.value}
                          className='min-h-9 rounded-md py-2 pr-8 pl-2 text-sm'
                        >
                          <span className='flex items-center gap-2'>
                            {config.icon}
                            <span className='truncate text-left'>{config.label}</span>
                          </span>
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <Button type='button' variant='outline' onClick={copyEnvBlock} className='h-9 gap-1.5 px-3 text-sm'>
                  {envCopied ? <CheckGlyph className='size-4' /> : <CopyGlyph className='size-4' />}
                  {envCopied ? 'Copied' : 'Copy'}
                </Button>
              </ButtonGroup>
            </CardHeader>

            <Card className='bg-muted/50 gap-0 overflow-hidden border py-0 shadow-none ring-0'>
              <CardHeader className='flex items-center justify-between border-b px-4 py-1.5!'>
                <div className='flex items-center gap-1.5'>
                  <span className='bg-destructive/70 size-2.5 rounded-full' />
                  <span className='size-2.5 rounded-full bg-amber-600/70 dark:bg-amber-400/70' />
                  <span className='size-2.5 rounded-full bg-emerald-600/70 dark:bg-emerald-400/70' />
                </div>
                <span className='text-muted-foreground font-mono text-xs'>.env.local</span>
              </CardHeader>
              <CardContent className='gap-0 overflow-x-auto px-4 py-2.5'>
                {envLines.map((line, index) => (
                  <div
                    key={line.name}
                    className='flex items-center gap-3 font-mono text-xs whitespace-nowrap sm:text-sm'
                  >
                    <span className='text-muted-foreground/60 select-none'>{index + 1}</span>
                    <span>
                      <span className='text-emerald-600 dark:text-emerald-400'>{line.name}</span>
                      <span className='text-muted-foreground'>=</span>
                      <span className={line.masked ? 'text-muted-foreground' : 'text-foreground'}>{line.display}</span>
                    </span>
                    {line.keyId && (
                      <button
                        type='button'
                        onClick={() => toggleReveal(line.keyId)}
                        aria-label={line.masked ? `Reveal ${line.name}` : `Hide ${line.name}`}
                        className='text-muted-foreground hover:text-foreground ml-auto shrink-0 rounded-sm p-1'
                      >
                        {line.masked ? <EyeGlyph className='size-4' /> : <EyeOffGlyph className='size-4' />}
                      </button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </Card>

          <Card className='bg-background gap-0 overflow-hidden border py-0 shadow-none ring-0 [--card-spacing:--spacing(4)]'>
            <CardHeader className='flex flex-wrap items-center justify-between gap-3 border-b p-4'>
              <div className='space-y-1'>
                <h3 className='text-sm font-semibold'>Keys</h3>
                <p className='text-muted-foreground text-sm'>Copy, reveal, rotate, or revoke workspace keys.</p>
              </div>
            </CardHeader>

            <ul className='divide-y'>
              {keys.map(key => (
                <li key={key.id} className='flex flex-col gap-3 p-3.5 sm:flex-row sm:items-center sm:justify-between'>
                  <div className='min-w-0 space-y-1'>
                    <div className='flex flex-wrap items-center gap-2'>
                      <span className='text-sm font-semibold'>{key.name}</span>
                      <Badge className={`border-0 font-medium ${statusStyles[key.status]}`}>{key.status}</Badge>
                    </div>
                    <p className='text-muted-foreground text-xs'>{key.tags.join(' • ')}</p>
                    <p
                      className={
                        justRotatedId === key.id
                          ? 'text-xs font-medium text-amber-600 dark:text-amber-400'
                          : 'text-muted-foreground text-xs'
                      }
                    >
                      {justRotatedId === key.id
                        ? 'New secret generated — update your environment.'
                        : `Last used ${key.lastUsedLabel}`}
                    </p>
                  </div>
                  <div className='flex flex-col items-start gap-1 sm:items-end'>
                    <InputGroup className='h-9 w-full sm:w-76 sm:shrink-0'>
                      <InputGroupInput readOnly value={displayValue(key)} className='font-mono text-xs!' />
                      <InputGroupAddon align='inline-end' className='gap-0.5'>
                        <Tooltip>
                          <TooltipTrigger
                            className='p-0!'
                            render={
                              <InputGroupButton
                                size='icon-xs'
                                onClick={() => copyKeyValue(key)}
                                aria-label={copiedId === key.id ? 'Copied' : `Copy ${key.name}`}
                              />
                            }
                          >
                            {copiedId === key.id ? <CheckGlyph className='size-4' /> : <CopyGlyph className='size-4' />}
                          </TooltipTrigger>
                          <TooltipContent>{copiedId === key.id ? 'Copied' : 'Copy'}</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger
                            className='p-0!'
                            render={
                              <InputGroupButton
                                size='icon-xs'
                                onClick={() => toggleReveal(key.id)}
                                aria-label={key.revealed ? `Hide ${key.name}` : `Reveal ${key.name}`}
                              />
                            }
                          >
                            {key.revealed ? <EyeOffGlyph className='size-4' /> : <EyeGlyph className='size-4' />}
                          </TooltipTrigger>
                          <TooltipContent>{key.revealed ? 'Hide' : 'Reveal'}</TooltipContent>
                        </Tooltip>
                        {key.manageable && (
                          <Tooltip>
                            <TooltipTrigger
                              className='p-0!'
                              render={
                                <InputGroupButton
                                  size='icon-xs'
                                  onClick={() => setRotatingId(key.id)}
                                  disabled={rotatingId === key.id}
                                  aria-label={`Rotate ${key.name}`}
                                />
                              }
                            >
                              <RotateGlyph className={rotatingId === key.id ? 'size-4 animate-spin' : 'size-4'} />
                            </TooltipTrigger>
                            <TooltipContent>Rotate</TooltipContent>
                          </Tooltip>
                        )}
                        {key.manageable && (
                          <Tooltip>
                            <TooltipTrigger
                              className='p-0!'
                              render={
                                <InputGroupButton
                                  size='icon-xs'
                                  onClick={() => setDeleteTarget(key)}
                                  className='text-destructive hover:text-destructive'
                                  aria-label={`Revoke ${key.name}`}
                                />
                              }
                            >
                              <TrashGlyph className='size-4' />
                            </TooltipTrigger>
                            <TooltipContent>Revoke</TooltipContent>
                          </Tooltip>
                        )}
                      </InputGroupAddon>
                    </InputGroup>
                    <span className='text-muted-foreground flex items-center gap-1 text-xs'>
                      <ClockGlyph className='size-3' />
                      {key.expiresLabel}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {!bannerDismissed && (
            <Card className='border-destructive/20 bg-destructive/10 flex-col items-stretch justify-between gap-3 border p-3.5 shadow-none ring-0 sm:flex-row sm:items-center'>
              <div className='flex min-w-0 items-start gap-3'>
                <IconPlaceholder
                  lucide='ShieldAlertIcon'
                  tabler='IconShieldExclamation'
                  hugeicons='ShieldQuestionMarkIcon'
                  phosphor='ShieldWarningIcon'
                  remixicon='RiShieldKeyholeLine'
                  className='text-destructive mt-0.5 size-4 shrink-0'
                />
                <div className='space-y-0.5'>
                  <p className='text-sm font-semibold'>Keep secret keys server-side</p>
                  <p className='text-muted-foreground text-sm'>
                    Rotate immediately if a key appears in client code, logs, or shared screenshots.
                  </p>
                </div>
              </div>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={() => setBannerDismissed(true)}
                className='border-destructive/30 text-destructive w-full shrink-0 sm:w-auto'
              >
                Dismiss
              </Button>
            </Card>
          )}
        </CardContent>

        <p role='status' aria-live='polite' className='sr-only'>
          {announcement}
        </p>

        <Dialog open={createOpen} onOpenChange={closeCreateDialog}>
          <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
            <form onSubmit={handleCreateSubmit} className='space-y-4' noValidate>
              <DialogHeader className='space-y-2'>
                <DialogTitle>Create a new key</DialogTitle>
                <DialogDescription>Generate a stack-scoped key with only the permissions it needs.</DialogDescription>
              </DialogHeader>

              <div className='space-y-2'>
                <Label htmlFor={`${id}-key-name`}>Key name</Label>
                <Input
                  id={`${id}-key-name`}
                  value={createValues.name}
                  onChange={event => updateCreateField('name', event.target.value)}
                  placeholder='e.g. Analytics service'
                  aria-invalid={!!createErrors.name}
                />
                {createErrors.name ? (
                  <p className='text-destructive text-xs'>{createErrors.name}</p>
                ) : (
                  <p className='text-muted-foreground text-xs'>Use a service or workflow name.</p>
                )}
              </div>

              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-2'>
                  <Label htmlFor={`${id}-key-stack`}>Stack</Label>
                  <Select
                    items={stackConfigs.map(config => ({ value: config.value, label: config.label }))}
                    value={createValues.stack}
                    onValueChange={value => {
                      if (value) updateCreateField('stack', value as StackValue)
                    }}
                  >
                    <SelectTrigger id={`${id}-key-stack`} className='h-9! w-full text-sm'>
                      <span className='flex min-w-0 items-center gap-2'>
                        {stackConfigs.find(config => config.value === createValues.stack)?.icon ?? stackConfigs[0].icon}
                        <SelectValue />
                      </span>
                    </SelectTrigger>
                    <SelectContent className='border-input min-w-0 border ring-0'>
                      <SelectGroup className='p-1'>
                        {stackConfigs.map(config => (
                          <SelectItem
                            key={config.value}
                            value={config.value}
                            className='min-h-9 rounded-md py-2 pr-8 pl-2 text-sm'
                          >
                            <span className='flex items-center gap-2'>
                              {config.icon}
                              <span className='truncate text-left'>{config.label}</span>
                            </span>
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <p className='text-muted-foreground text-xs'>
                    {stackConfigs.find(config => config.value === createValues.stack)?.helper}
                  </p>
                </div>
                <div className='space-y-2'>
                  <Label htmlFor={`${id}-key-environment`}>Environment</Label>
                  <Select
                    items={environmentConfigs.map(config => ({ value: config.value, label: config.value }))}
                    value={createValues.environment}
                    onValueChange={value => {
                      if (value) updateCreateField('environment', value as EnvironmentValue)
                    }}
                  >
                    <SelectTrigger id={`${id}-key-environment`} className='h-9! w-full text-sm'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className='border-input min-w-0 border ring-0'>
                      <SelectGroup className='p-1'>
                        {environmentConfigs.map(config => (
                          <SelectItem
                            key={config.value}
                            value={config.value}
                            className='min-h-9 rounded-md py-2 pr-8 pl-2 text-sm'
                          >
                            {config.value}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                  <p className='text-muted-foreground text-xs'>
                    {environmentConfigs.find(config => config.value === createValues.environment)?.helper}
                  </p>
                </div>
              </div>

              <div className='space-y-2'>
                <Label htmlFor={`${id}-key-expiration`}>Expiration</Label>
                <Select
                  items={expirationOptions}
                  value={createValues.expiration}
                  onValueChange={value => {
                    if (value) updateCreateField('expiration', value as ExpirationValue)
                  }}
                >
                  <SelectTrigger id={`${id}-key-expiration`} className='h-9! w-full text-sm'>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className='border-input min-w-0 border ring-0'>
                    <SelectGroup className='p-1'>
                      {expirationOptions.map(option => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className='min-h-9 rounded-md py-2 pr-8 pl-2 text-sm'
                        >
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <Label htmlFor={`${id}-key-owners`}>Access owners</Label>
                  <span className='text-muted-foreground text-xs'>{createValues.ownerIds.length} assigned</span>
                </div>
                <Combobox
                  multiple
                  autoHighlight
                  id={`${id}-key-owners`}
                  items={ownerPool.map(owner => owner.id)}
                  value={createValues.ownerIds}
                  onValueChange={value => updateCreateField('ownerIds', value as string[])}
                >
                  <ComboboxChips ref={ownersAnchor}>
                    <ComboboxValue>
                      {(values: string[]) => (
                        <>
                          {values.map(ownerId => {
                            const owner = ownerPool.find(candidate => candidate.id === ownerId)

                            if (!owner) return null

                            return (
                              <ComboboxChip key={ownerId} className='gap-1.5'>
                                <Avatar size='sm'>
                                  <AvatarImage src={ownerAvatarUrl(owner.avatar)} alt='' loading='lazy' />
                                  <AvatarFallback className='text-xs'>{owner.name.charAt(0)}</AvatarFallback>
                                </Avatar>
                                {owner.name}
                              </ComboboxChip>
                            )
                          })}
                          <ComboboxChipsInput placeholder={values.length === 0 ? 'Add owners...' : ''} />
                        </>
                      )}
                    </ComboboxValue>
                  </ComboboxChips>
                  <ComboboxContent anchor={ownersAnchor}>
                    <ComboboxEmpty>No teammate found.</ComboboxEmpty>
                    <ComboboxList>
                      {(ownerId: string) => {
                        const owner = ownerPool.find(candidate => candidate.id === ownerId)

                        if (!owner) return null

                        return (
                          <ComboboxItem key={ownerId} value={ownerId} className='gap-2'>
                            <Avatar size='sm'>
                              <AvatarImage src={ownerAvatarUrl(owner.avatar)} alt='' loading='lazy' />
                              <AvatarFallback className='text-xs'>{owner.name.charAt(0)}</AvatarFallback>
                            </Avatar>
                            {owner.name}
                          </ComboboxItem>
                        )
                      }}
                    </ComboboxList>
                  </ComboboxContent>
                </Combobox>
                {createErrors.ownerIds ? (
                  <p className='text-destructive text-xs'>{createErrors.ownerIds}</p>
                ) : (
                  <p className='text-muted-foreground text-xs'>People who can view, rotate, or revoke this key.</p>
                )}
              </div>

              <div className='space-y-2'>
                <div className='flex items-center justify-between'>
                  <Label>Scopes</Label>
                  <span className='text-muted-foreground text-xs'>{createValues.scopes.length} selected</span>
                </div>
                <div className='grid grid-cols-2 gap-2'>
                  {scopePermissions.map(scope => {
                    const isChecked = createValues.scopes.includes(scope.value)

                    return (
                      <Label
                        key={scope.value}
                        className='hover:bg-accent/50 has-aria-checked:border-primary has-aria-checked:bg-accent flex h-10 cursor-pointer items-center gap-2 rounded-lg border p-2.5 text-sm font-normal'
                      >
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={checked => toggleScope(scope.value, checked === true)}
                        />
                        {scope.label}
                      </Label>
                    )
                  })}
                </div>
                {createErrors.scopes && <p className='text-destructive text-xs'>{createErrors.scopes}</p>}
              </div>

              <DialogFooter>
                <DialogClose render={<Button type='button' variant='outline' />}>Cancel</DialogClose>
                <Button type='submit'>
                  <IconPlaceholder
                    lucide='PlusIcon'
                    tabler='IconPlus'
                    hugeicons='PlusSignIcon'
                    phosphor='PlusIcon'
                    remixicon='RiAddLine'
                    className='size-4'
                  />
                  Create Key
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={!!deleteTarget} onOpenChange={open => !open && setDeleteTarget(null)}>
          <DialogContent className='sm:max-w-md'>
            <DialogHeader className='space-y-2'>
              <DialogTitle>Revoke {deleteTarget?.name}?</DialogTitle>
              <DialogDescription>
                This key will stop working immediately. Any service still using it will fail to authenticate.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <DialogClose render={<Button type='button' variant='outline' />}>Cancel</DialogClose>
              <Button type='button' variant='destructive' onClick={confirmDelete}>
                Revoke key
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Card>
    </TooltipProvider>
  )
}

export default FormLayout
