'use client'

// React Imports
import { useEffect, useId, useRef, useState, type FormEvent } from 'react'

// Third-party Imports
import { z } from 'zod'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'

const settingsSchema = z.object({
  project: z.enum(['northstar-studio', 'atlas-dashboard', 'orbit-store']),
  environment: z.enum(['Production', 'Preview', 'Development']),
  branch: z.enum(['main', 'develop', 'staging']),
  buildCommand: z.string(),
  outputDirectory: z.string(),
  nodeVersion: z.enum(['20.x (LTS)', '22.x', '24.x']),
  autoDeploy: z.boolean(),
  manualApproval: z.boolean(),
  rollbackOnFailure: z.boolean().default(false),
  domain: z.string(),
  notifySuccess: z.boolean(),
  notifyFailure: z.boolean(),
  notifyWarnings: z.boolean(),
  clearCache: z.boolean(),
  runMigrations: z.boolean(),
  restartApp: z.boolean(),
  canaryRelease: z.boolean().default(false)
})

export type DeploymentSettings = z.infer<typeof settingsSchema>

type Props = {
  onDeploy?: (settings: DeploymentSettings) => Promise<void> | void
}

const defaultSettings: DeploymentSettings = {
  project: 'northstar-studio',
  environment: 'Production',
  branch: 'main',
  buildCommand: 'npm run build',
  outputDirectory: '.next',
  nodeVersion: '20.x (LTS)',
  autoDeploy: true,
  manualApproval: false,
  rollbackOnFailure: false,
  domain: 'https://app.northstar.studio',
  notifySuccess: false,
  notifyFailure: false,
  notifyWarnings: false,
  clearCache: false,
  runMigrations: false,
  restartApp: false,
  canaryRelease: false
}

const selectFields = [
  {
    key: 'project',
    label: 'Project',
    options: ['northstar-studio', 'atlas-dashboard', 'orbit-store']
  },
  {
    key: 'environment',
    label: 'Environment',
    options: ['Production', 'Preview', 'Development']
  },
  {
    key: 'branch',
    label: 'Branch',
    options: ['main', 'develop', 'staging']
  }
] as const

const environmentTextStyles: Record<DeploymentSettings['environment'], string> = {
  Production: 'text-emerald-600 dark:text-emerald-400',
  Preview: 'text-amber-600 dark:text-amber-400',
  Development: 'text-blue-600 dark:text-blue-400'
}

const checkboxGroups = [
  {
    label: 'Deployment Rules',
    options: [
      { key: 'autoDeploy', label: 'Auto deploy on push' },
      { key: 'manualApproval', label: 'Require manual approval' },
      { key: 'rollbackOnFailure', label: 'Rollback on deployment failure' }
    ]
  },
  {
    label: 'Notifications',
    options: [
      { key: 'notifySuccess', label: 'Send deployment success notification' },
      { key: 'notifyFailure', label: 'Send deployment failure notification' },
      { key: 'notifyWarnings', label: 'Send build warnings notification' }
    ]
  },
  {
    label: 'Post Deployment',
    options: [
      { key: 'clearCache', label: 'Clear build cache before deploy' },
      { key: 'runMigrations', label: 'Run database migrations' },
      { key: 'restartApp', label: 'Restart application after deploy' },
      {
        key: 'canaryRelease',
        label: 'Enable canary release',
        disabled: true,
        tooltip: 'Canary releases are coming soon and cannot be enabled yet.'
      }
    ]
  }
] as const

const projectDomains: Record<DeploymentSettings['project'], string> = {
  'northstar-studio': 'https://app.northstar.studio',
  'atlas-dashboard': 'https://app.atlas-dashboard.com',
  'orbit-store': 'https://shop.orbit-store.com'
}

const draftKey = 'shadcn-studio-form-layout-10-base'
const rowClassName = 'grid gap-2 md:grid-cols-[1fr_2fr] md:gap-6'

const HelpTooltip = ({ label, children }: { label: string; children: string }) => (
  <Tooltip>
    <TooltipTrigger
      type='button'
      aria-label={label}
      className='text-muted-foreground flex size-5 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2'
    >
      <IconPlaceholder
        lucide='CircleHelpIcon'
        tabler='IconHelpCircle'
        hugeicons='HelpCircleIcon'
        phosphor='QuestionIcon'
        remixicon='RiQuestionLine'
        className='size-4'
      />
    </TooltipTrigger>
    <TooltipContent>{children}</TooltipContent>
  </Tooltip>
)

const FormLayout = ({ onDeploy }: Props) => {
  const id = useId()
  const [settings, setSettings] = useState(defaultSettings)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null)
  const [status, setStatus] = useState<'ready' | 'deploying' | 'deployed' | 'preview'>('ready')
  const submitting = useRef(false)
  const feedbackRef = useRef<HTMLParagraphElement>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(draftKey)

      if (!saved) return
      const result = settingsSchema.safeParse(JSON.parse(saved))

      if (result.success) {
        setSettings(result.data)
        setFeedback('Saved draft restored.')
      } else {
        setFeedback('Saved draft could not be restored.')
      }
    } catch {
      setFeedback('Saved draft could not be restored.')
    }
  }, [])

  const updateSetting = <K extends keyof DeploymentSettings>(key: K, value: DeploymentSettings[K]) => {
    setSettings(current => ({
      ...current,
      [key]: value,
      ...(key === 'project' && { domain: projectDomains[value as DeploymentSettings['project']] })
    }))
    setStatus('ready')
    setFeedback('')
    setError('')
  }

  useEffect(() => {
    if (copiedUrl === null) return

    const timeout = window.setTimeout(() => setCopiedUrl(null), 2000)

    return () => window.clearTimeout(timeout)
  }, [copiedUrl])

  const copyUrl = async () => {
    const url = settings.domain

    if (!url.trim()) return

    try {
      await navigator.clipboard.writeText(url)
      setCopiedUrl(url)
      setError('')
      setFeedback('URL copied to clipboard.')
    } catch {
      setCopiedUrl(null)
      setError('Unable to copy. Select the URL and copy it manually.')
    }
  }

  const saveDraft = () => {
    try {
      localStorage.setItem(draftKey, JSON.stringify(settings))
      setError('')
      setFeedback('Draft saved on this device.')
    } catch {
      setError('Unable to save this draft. Check your browser storage settings and try again.')
    }
  }

  const handleDeploy = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (submitting.current) return
    setError('')
    setFeedback('')

    submitting.current = true
    setStatus('deploying')

    try {
      if (onDeploy) {
        await onDeploy({
          ...settings,
          buildCommand: settings.buildCommand.trim(),
          outputDirectory: settings.outputDirectory.trim(),
          domain: settings.domain.trim()
        })
        setStatus('deployed')
        setFeedback(
          settings.manualApproval ? 'Deployment submitted for approval.' : 'Deployment submitted successfully.'
        )
      } else {
        setStatus('preview')
        setFeedback('Deployment preview complete. Project was deployed.')
      }
    } catch {
      setStatus('ready')
      setError('Deployment failed. Your settings are preserved. Please try again.')
    } finally {
      submitting.current = false
    }
  }

  useEffect(() => {
    if (error) feedbackRef.current?.focus()
  }, [error])

  const renderCheckboxGroup = (group: (typeof checkboxGroups)[number]) => (
    <div
      className={rowClassName}
      key={group.label}
      role='group'
      aria-labelledby={`${id}-${group.options[0].key}-heading`}
    >
      <h3 id={`${id}-${group.options[0].key}-heading`} className='pt-0.5 text-sm font-semibold'>
        {group.label}
      </h3>
      <div className='space-y-1'>
        {group.options.map(option => {
          const isDisabled = 'disabled' in option && option.disabled

          return (
            <div key={option.key} className='flex items-start gap-2'>
              <Checkbox
                id={`${id}-${option.key}`}
                checked={settings[option.key]}
                onCheckedChange={checked => updateSetting(option.key, checked === true)}
                disabled={isDisabled}
                className={isDisabled ? 'mt-0.5 size-4 cursor-not-allowed rounded-sm' : 'mt-0.5 size-4 rounded-sm'}
              />
              <Label
                htmlFor={`${id}-${option.key}`}
                className={
                  isDisabled
                    ? 'text-muted-foreground cursor-not-allowed text-sm leading-5 font-normal italic opacity-50'
                    : 'text-sm leading-5 font-normal'
                }
              >
                {option.label}
              </Label>
              {isDisabled && (
                <Badge variant='outline' className='h-5 px-1.5 text-xs font-normal'>
                  Soon
                </Badge>
              )}
              {'tooltip' in option && option.tooltip && (
                <HelpTooltip label={`About ${option.label}`}>{option.tooltip}</HelpTooltip>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )

  return (
    <TooltipProvider>
      <Card className='bg-muted/50 mx-auto w-full max-w-2xl gap-0 border py-0 shadow-none ring-0'>
        <form onSubmit={handleDeploy} aria-labelledby={`${id}-title`}>
          <CardHeader className='flex flex-wrap items-center justify-between gap-3 px-4 py-3'>
            <div className='space-y-1'>
              <h2 id={`${id}-title`} className='flex items-center gap-2 text-base font-semibold'>
                <IconPlaceholder
                  lucide='RocketIcon'
                  tabler='IconRocket'
                  hugeicons='Rocket01Icon'
                  phosphor='RocketIcon'
                  remixicon='RiRocketLine'
                  className='size-4'
                />
                Project Deployment Setup
              </h2>
              <p className='text-muted-foreground text-sm'>
                Configure your deployment settings and launch your project.
              </p>
            </div>
            <Badge
              className='gap-2 border-0 bg-green-600/15 font-medium text-green-600 dark:bg-green-400/15 dark:text-green-400'
              role='status'
            >
              <span className='size-2 rounded-full bg-current' />
              {status === 'deploying'
                ? 'Deploying...'
                : status === 'deployed'
                  ? 'Deployment submitted'
                  : status === 'preview'
                    ? 'Preview complete'
                    : 'Ready to deploy'}
            </Badge>
          </CardHeader>

          <CardContent className='text-muted-foreground flex flex-row! flex-wrap items-center gap-3 px-4 pb-3 text-sm'>
            <span className='flex items-center gap-1.5'>
              <IconPlaceholder
                lucide='FolderIcon'
                tabler='IconFolder'
                hugeicons='Folder01Icon'
                phosphor='FolderIcon'
                remixicon='RiFolderLine'
                className='size-3.5'
              />
              {settings.project}
            </span>
            <span className={`flex items-center gap-1.5 font-medium ${environmentTextStyles[settings.environment]}`}>
              <IconPlaceholder
                lucide='ServerIcon'
                tabler='IconServer'
                hugeicons='ServerStackIcon'
                phosphor='HardDrivesIcon'
                remixicon='RiServerLine'
                className='size-3.5'
              />
              {settings.environment}
            </span>
            <span className='flex items-center gap-1.5'>
              <IconPlaceholder
                lucide='GitBranchIcon'
                tabler='IconGitBranch'
                hugeicons='GitBranchIcon'
                phosphor='GitBranchIcon'
                remixicon='RiGitBranchLine'
                className='size-3.5'
              />
              {settings.branch}
            </span>
          </CardContent>

          <CardContent className='px-3'>
            <fieldset
              disabled={status === 'deploying'}
              className='bg-background space-y-3 rounded-xl border p-4 disabled:opacity-60'
            >
              <legend className='sr-only'>Deployment settings</legend>
              {selectFields.map(field => (
                <div key={field.key} className={rowClassName}>
                  <div className='flex items-center gap-4'>
                    <Label htmlFor={`${id}-${field.key}`} className='text-sm font-semibold'>
                      {field.label}
                    </Label>
                    {field.key === 'project' && (
                      <HelpTooltip label='About projects'>Choose the project you want to deploy.</HelpTooltip>
                    )}
                  </div>
                  <Select
                    items={field.options.map(option => ({ value: option, label: option }))}
                    value={settings[field.key]}
                    onValueChange={value => {
                      if (value) updateSetting(field.key, value as DeploymentSettings[typeof field.key])
                    }}
                  >
                    <SelectTrigger
                      id={`${id}-${field.key}`}
                      className='h-9 w-full min-w-0 px-3 py-2 text-sm data-[size=default]:h-9'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className='border-input min-w-0 border ring-0'>
                      <SelectGroup className='p-1'>
                        {field.options.map(option => (
                          <SelectItem key={option} value={option} className='min-h-9 rounded-md py-2 pr-8 pl-2 text-sm'>
                            {option}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              ))}

              <div className={rowClassName} role='group' aria-labelledby={`${id}-build-heading`}>
                <h3 id={`${id}-build-heading`} className='pt-2 text-sm font-semibold'>
                  Build Settings
                </h3>
                <div className='space-y-2'>
                  <div className='grid items-center gap-2 sm:grid-cols-[1fr_2fr] sm:gap-3'>
                    <Label htmlFor={`${id}-build-command`} className='text-muted-foreground text-sm font-normal'>
                      Build command
                    </Label>
                    <Input
                      id={`${id}-build-command`}
                      value={settings.buildCommand}
                      onChange={event => updateSetting('buildCommand', event.target.value)}
                      required
                      pattern='.*\S.*'
                      className='h-9 px-3 py-2 md:text-sm'
                    />
                  </div>
                  <div className='grid items-center gap-2 sm:grid-cols-[1fr_2fr] sm:gap-3'>
                    <Label htmlFor={`${id}-output-directory`} className='text-muted-foreground text-sm font-normal'>
                      Output directory
                    </Label>
                    <Input
                      id={`${id}-output-directory`}
                      value={settings.outputDirectory}
                      onChange={event => updateSetting('outputDirectory', event.target.value)}
                      required
                      pattern='.*\S.*'
                      className='h-9 px-3 py-2 md:text-sm'
                    />
                  </div>
                  <div className='grid items-center gap-2 sm:grid-cols-[1fr_2fr] sm:gap-3'>
                    <Label htmlFor={`${id}-node-version`} className='text-muted-foreground text-sm font-normal'>
                      Node.js version
                    </Label>
                    <Select
                      items={settingsSchema.shape.nodeVersion.options.map(version => ({
                        value: version,
                        label: version
                      }))}
                      value={settings.nodeVersion}
                      onValueChange={value => {
                        if (value) updateSetting('nodeVersion', value as DeploymentSettings['nodeVersion'])
                      }}
                    >
                      <SelectTrigger
                        id={`${id}-node-version`}
                        className='h-9 w-full min-w-0 px-3 py-2 text-sm data-[size=default]:h-9'
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className='border-input min-w-0 border ring-0'>
                        <SelectGroup className='p-1'>
                          {settingsSchema.shape.nodeVersion.options.map(version => (
                            <SelectItem
                              key={version}
                              value={version}
                              className='min-h-9 rounded-md py-2 pr-8 pl-2 text-sm'
                            >
                              {version}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {renderCheckboxGroup(checkboxGroups[0])}

              <div className={rowClassName}>
                <div className='flex items-center gap-4'>
                  <Label htmlFor={`${id}-domain`} className='text-sm font-semibold'>
                    Domain & URL
                  </Label>
                  <HelpTooltip label='About the deployment URL'>
                    Enter the full HTTP or HTTPS address for your project.
                  </HelpTooltip>
                </div>
                <InputGroup className='h-9'>
                  <InputGroupAddon>
                    <IconPlaceholder
                      lucide='LinkIcon'
                      tabler='IconLink'
                      hugeicons='Link01Icon'
                      phosphor='LinkIcon'
                      remixicon='RiLink'
                      className='size-4'
                    />
                  </InputGroupAddon>
                  <InputGroupInput
                    id={`${id}-domain`}
                    type='url'
                    pattern='https?://.+'
                    required
                    value={settings.domain}
                    onChange={event => updateSetting('domain', event.target.value)}
                    className='md:text-sm'
                  />
                  <InputGroupAddon align='inline-end'>
                    <InputGroupButton
                      size='icon-xs'
                      onClick={copyUrl}
                      disabled={!settings.domain.trim()}
                      aria-label={copiedUrl === settings.domain ? 'URL copied' : 'Copy URL'}
                      title={copiedUrl === settings.domain ? 'Copied!' : 'Copy URL'}
                    >
                      {copiedUrl === settings.domain ? (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className='size-4'
                        />
                      ) : (
                        <IconPlaceholder
                          lucide='CopyIcon'
                          tabler='IconCopy'
                          hugeicons='CopyIcon'
                          phosphor='CopyIcon'
                          remixicon='RiFileCopyLine'
                          className='size-4'
                        />
                      )}
                    </InputGroupButton>
                  </InputGroupAddon>
                </InputGroup>
              </div>

              {renderCheckboxGroup(checkboxGroups[1])}
              {renderCheckboxGroup(checkboxGroups[2])}
            </fieldset>
          </CardContent>

          <CardFooter className='grid items-center gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1fr)_auto]'>
            <div className='flex h-10 min-w-0 items-center'>
              <p
                ref={feedbackRef}
                tabIndex={-1}
                role={error ? 'alert' : 'status'}
                className={`max-h-full overflow-y-auto text-sm ${error ? 'text-destructive' : 'text-muted-foreground'}`}
              >
                {error || feedback || 'Draft stays private.'}
              </p>
            </div>
            <div className='flex flex-wrap gap-2 max-sm:w-full'>
              <Button
                type='button'
                variant='outline'
                onClick={saveDraft}
                disabled={status === 'deploying'}
                size='sm'
                className='max-sm:flex-1'
              >
                <IconPlaceholder
                  lucide='SaveIcon'
                  tabler='IconDeviceFloppy'
                  hugeicons='FloppyDiskIcon'
                  phosphor='FloppyDiskIcon'
                  remixicon='RiSaveLine'
                  className='size-4'
                />
                Save draft
              </Button>
              <Button type='submit' disabled={status === 'deploying'} size='sm' className='max-sm:flex-1'>
                <IconPlaceholder
                  lucide='RocketIcon'
                  tabler='IconRocket'
                  hugeicons='Rocket01Icon'
                  phosphor='RocketIcon'
                  remixicon='RiRocketLine'
                  className='size-4'
                />
                {status === 'deploying' ? 'Deploying...' : 'Deploy project'}
              </Button>
            </div>
          </CardFooter>
        </form>
      </Card>
    </TooltipProvider>
  )
}

export default FormLayout
