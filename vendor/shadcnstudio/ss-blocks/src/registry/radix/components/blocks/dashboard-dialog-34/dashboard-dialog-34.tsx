'use client'

// React Imports
import { useEffect, useState, type ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'

// Util Imports
import { cn } from '@/lib/utils'

type Step = 'review' | 'connecting' | 'connected'

type Repository = {
  id: string
  name: string
  language: string
  languageColor: string
  visibility: 'private' | 'public'
  updatedAt: string
}

type Permission = {
  id: string
  name: string
  description: string
  icon: ReactNode
  writable: boolean
}

const REPOSITORIES: Repository[] = [
  {
    id: 'storefront-web',
    name: 'acme-labs/storefront-web',
    language: 'TypeScript',
    languageColor: 'bg-blue-600',
    visibility: 'private',
    updatedAt: '2h ago'
  },
  {
    id: 'billing-api',
    name: 'acme-labs/billing-api',
    language: 'Go',
    languageColor: 'bg-amber-600',
    visibility: 'private',
    updatedAt: 'Yesterday'
  },
  {
    id: 'design-tokens',
    name: 'acme-labs/design-tokens',
    language: 'CSS',
    languageColor: 'bg-emerald-600',
    visibility: 'public',
    updatedAt: '3d ago'
  }
]

const PERMISSIONS: Permission[] = [
  {
    id: 'code',
    name: 'Repository contents',
    description: 'Clone and read source code to build your project.',
    writable: false,
    icon: (
      <IconPlaceholder
        lucide='CodeIcon'
        tabler='IconCode'
        hugeicons='CodeIcon'
        phosphor='CodeSimpleIcon'
        remixicon='RiCodeLine'
        className='size-4'
      />
    )
  },
  {
    id: 'pull-requests',
    name: 'Pull requests',
    description: 'Comment preview links on pull requests.',
    writable: true,
    icon: (
      <IconPlaceholder
        lucide='GitPullRequestIcon'
        tabler='IconGitPullRequest'
        hugeicons='GitPullRequestIcon'
        phosphor='GitPullRequestIcon'
        remixicon='RiGitPullRequestLine'
        className='size-4'
      />
    )
  },
  {
    id: 'commit-statuses',
    name: 'Commit statuses',
    description: 'Report build and deploy results on commits.',
    writable: true,
    icon: (
      <IconPlaceholder
        lucide='GitBranchIcon'
        tabler='IconGitBranch'
        hugeicons='GitBranchIcon'
        phosphor='GitBranchIcon'
        remixicon='RiGitBranchLine'
        className='size-4'
      />
    )
  }
]

const DEFAULT_WRITE_ACCESS: Record<string, boolean> = { 'pull-requests': true, 'commit-statuses': true }

const ConnectorDots = ({ active }: { active: boolean }) => (
  <div className='flex items-center gap-1' aria-hidden='true'>
    {[0, 1, 2].map(dot => (
      <span
        key={dot}
        style={{ animationDelay: `${dot * 150}ms` }}
        className={cn('bg-muted-foreground/40 size-1 rounded-full', active && 'bg-primary animate-pulse')}
      />
    ))}
  </div>
)

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const ConnectGitHubDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  // States
  const [open, setOpen] = useState(defaultOpen)
  const [step, setStep] = useState<Step>('review')
  const [query, setQuery] = useState('')
  const [selectedRepos, setSelectedRepos] = useState<Set<string>>(new Set(['storefront-web']))
  const [writeAccess, setWriteAccess] = useState<Record<string, boolean>>(DEFAULT_WRITE_ACCESS)
  const [autoDeploy, setAutoDeploy] = useState(true)
  const [agreed, setAgreed] = useState(false)

  // Vars
  const filteredRepos = REPOSITORIES.filter(repo => repo.name.toLowerCase().includes(query.trim().toLowerCase()))
  const allFilteredSelected = filteredRepos.length > 0 && filteredRepos.every(repo => selectedRepos.has(repo.id))
  const repoCount = selectedRepos.size
  const writeCount = PERMISSIONS.filter(permission => writeAccess[permission.id]).length

  const isReview = step === 'review'
  const isConnecting = step === 'connecting'

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen && step === 'connecting') return

    if (!isOpen) {
      setStep('review')
      setQuery('')
      setSelectedRepos(new Set(['storefront-web']))
      setWriteAccess(DEFAULT_WRITE_ACCESS)
      setAutoDeploy(true)
      setAgreed(false)
    }

    setOpen(isOpen)
  }

  const toggleRepo = (id: string) => {
    setSelectedRepos(prev => {
      const next = new Set(prev)

      if (next.has(id)) next.delete(id)
      else next.add(id)

      return next
    })
  }

  const toggleAllFiltered = () => {
    setSelectedRepos(prev => {
      const next = new Set(prev)

      for (const repo of filteredRepos) {
        if (allFilteredSelected) next.delete(repo.id)
        else next.add(repo.id)
      }

      return next
    })
  }

  useEffect(() => {
    if (step !== 'connecting') return

    const timer = setTimeout(() => setStep('connected'), 1800)

    return () => clearTimeout(timer)
  }, [step])

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('flex max-h-[90dvh] flex-col gap-0 overflow-hidden p-0 sm:max-w-lg', className)}>
        <DialogHeader className='items-center gap-3 px-6 pt-8 pb-5 text-center'>
          <div className='flex items-center gap-3'>
            <span className='bg-foreground text-background flex size-11 items-center justify-center rounded-xl shadow-xs'>
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-white.png?width=48&format=auto'
                alt='GitHub'
                loading='lazy'
                className='size-6 dark:hidden'
              />
              <img
                src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png?width=48&format=auto'
                alt='GitHub'
                loading='lazy'
                className='hidden size-6 dark:block'
              />
            </span>
            <ConnectorDots active={isConnecting} />
            <span className='bg-primary text-primary-foreground flex size-11 items-center justify-center rounded-xl shadow-xs'>
              <IconPlaceholder
                lucide='RocketIcon'
                tabler='IconRocket'
                hugeicons='Rocket01Icon'
                phosphor='RocketIcon'
                remixicon='RiRocketLine'
                className='size-5'
              />
            </span>
          </div>
          <div className='space-y-1'>
            <DialogTitle className='text-lg font-semibold'>
              {step === 'connected' ? 'GitHub connected' : 'Connect GitHub to Launchpad'}
            </DialogTitle>
            <DialogDescription>
              {step === 'connected'
                ? `${repoCount} ${repoCount === 1 ? 'repository is' : 'repositories are'} ready to deploy.`
                : 'Choose what Launchpad can access and deploy.'}
            </DialogDescription>
          </div>
        </DialogHeader>

        {step === 'connected' ? (
          <div className='flex flex-col gap-4 px-6 pb-6'>
            <Card className='bg-muted/40 gap-0 py-0 text-sm shadow-none'>
              <ul className='divide-y'>
                {[
                  `${repoCount} ${repoCount === 1 ? 'repository' : 'repositories'} linked`,
                  `${writeCount} write ${writeCount === 1 ? 'permission' : 'permissions'} granted`,
                  autoDeploy ? 'Auto-deploy on push is on' : 'Auto-deploy on push is off'
                ].map(line => (
                  <li key={line} className='flex items-center gap-2.5 px-3 py-2.5'>
                    <IconPlaceholder
                      lucide='CircleCheckIcon'
                      tabler='IconCircleCheck'
                      hugeicons='CheckmarkCircle02Icon'
                      phosphor='CheckCircleIcon'
                      remixicon='RiCheckboxCircleLine'
                      className='size-4 text-green-600 dark:text-green-400'
                    />
                    {line}
                  </li>
                ))}
              </ul>
            </Card>
            <DialogFooter>
              <DialogClose asChild>
                <Button className='w-full sm:w-auto'>Go to dashboard</Button>
              </DialogClose>
            </DialogFooter>
          </div>
        ) : (
          <>
            <div
              className={cn(
                'flex-1 space-y-5 overflow-x-hidden overflow-y-auto border-t px-4 py-5 sm:px-6',
                isConnecting && 'opacity-60'
              )}
            >
              <div className='flex items-center gap-3'>
                <Avatar size='lg'>
                  <AvatarFallback>
                    <IconPlaceholder
                      lucide='Building2Icon'
                      tabler='IconBuilding'
                      hugeicons='Building03Icon'
                      phosphor='BuildingsIcon'
                      remixicon='RiBuilding2Line'
                      className='size-4'
                    />
                  </AvatarFallback>
                </Avatar>
                <div className='min-w-0 flex-1'>
                  <p className='truncate text-sm font-medium'>acme-labs</p>
                  <p className='text-muted-foreground truncate text-xs'>dev@acme-labs.io</p>
                </div>
                <Button
                  variant='outline'
                  size='sm'
                  disabled={!isReview}
                  className='shrink-0 max-sm:size-8 max-sm:p-0'
                  aria-label='Switch account'
                >
                  <IconPlaceholder
                    lucide='ArrowLeftRightIcon'
                    tabler='IconArrowsExchange'
                    hugeicons='ArrowDataTransferHorizontalIcon'
                    phosphor='ArrowsLeftRightIcon'
                    remixicon='RiArrowLeftRightLine'
                    className='size-4'
                  />
                  <span className='max-sm:sr-only'>Switch account</span>
                </Button>
              </div>

              <Separator />

              <fieldset className='space-y-2.5' disabled={!isReview}>
                <legend className='text-sm font-semibold'>Repository access</legend>
                <Card className='gap-0 py-0 shadow-none'>
                  <div className='flex items-center gap-2 border-b p-2'>
                    <InputGroup className='flex-1'>
                      <InputGroupAddon>
                        <IconPlaceholder
                          lucide='SearchIcon'
                          tabler='IconSearch'
                          hugeicons='SearchIcon'
                          phosphor='MagnifyingGlassIcon'
                          remixicon='RiSearchLine'
                          className='size-4'
                        />
                      </InputGroupAddon>
                      <InputGroupInput
                        value={query}
                        onChange={event => setQuery(event.target.value)}
                        placeholder='Search repositories…'
                        aria-label='Search repositories'
                      />
                    </InputGroup>
                    <Button
                      type='button'
                      variant='ghost'
                      size='sm'
                      onClick={toggleAllFiltered}
                      disabled={filteredRepos.length === 0}
                    >
                      {allFilteredSelected ? 'Clear' : 'Select all'}
                    </Button>
                  </div>
                  <ul className='divide-y'>
                    {filteredRepos.length === 0 && (
                      <li className='text-muted-foreground px-3 py-6 text-center text-sm'>
                        No repositories match “{query}”.
                      </li>
                    )}
                    {filteredRepos.map(repo => (
                      <li key={repo.id} className='hover:bg-muted/40 relative flex items-center gap-3 px-3 py-2.5'>
                        <Checkbox
                          id={`repo-${repo.id}`}
                          checked={selectedRepos.has(repo.id)}
                          onCheckedChange={() => toggleRepo(repo.id)}
                        />
                        <div className='min-w-0 flex-1'>
                          <Label
                            htmlFor={`repo-${repo.id}`}
                            className='block h-5 cursor-pointer truncate text-sm font-medium after:absolute after:inset-0'
                          >
                            {repo.name}
                          </Label>
                          <p className='text-muted-foreground mt-0.5 flex items-center gap-1.5 text-xs'>
                            <span className={cn('size-2 rounded-full', repo.languageColor)} />
                            {repo.language}
                            <span aria-hidden='true'>·</span>
                            {repo.updatedAt}
                          </p>
                        </div>
                        <Badge variant='outline' className='gap-1 font-normal capitalize'>
                          {repo.visibility === 'private' ? (
                            <IconPlaceholder
                              lucide='LockIcon'
                              tabler='IconLock'
                              hugeicons='SquareLock02Icon'
                              phosphor='LockIcon'
                              remixicon='RiLockLine'
                              className='size-3'
                            />
                          ) : (
                            <IconPlaceholder
                              lucide='GlobeIcon'
                              tabler='IconWorld'
                              hugeicons='Globe02Icon'
                              phosphor='GlobeIcon'
                              remixicon='RiGlobalLine'
                              className='size-3'
                            />
                          )}
                          {repo.visibility}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                </Card>
              </fieldset>

              <Separator />

              <fieldset className='space-y-2.5' disabled={!isReview}>
                <legend className='text-sm font-semibold'>Permissions</legend>
                <Card className='gap-0 py-0 shadow-none'>
                  <ul className='divide-y'>
                    {PERMISSIONS.map(permission => (
                      <li
                        key={permission.id}
                        className='flex flex-col gap-2.5 px-3 py-3 sm:flex-row sm:items-center sm:gap-3 sm:py-2.5'
                      >
                        <div className='flex min-w-0 flex-1 items-start gap-3 sm:items-center'>
                          <span className='bg-muted text-muted-foreground flex size-8 shrink-0 items-center justify-center rounded-md'>
                            {permission.icon}
                          </span>
                          <div className='min-w-0 flex-1'>
                            <p className='text-sm font-medium'>{permission.name}</p>
                            <p className='text-muted-foreground mt-0.5 text-xs'>{permission.description}</p>
                          </div>
                        </div>
                        {permission.writable ? (
                          <div className='flex shrink-0 items-center justify-between gap-2 max-sm:ml-11'>
                            <Label
                              htmlFor={`permission-${permission.id}`}
                              className='text-muted-foreground text-xs font-normal max-sm:sr-only sm:w-20 sm:justify-end'
                            >
                              {writeAccess[permission.id] ? 'Read & write' : 'Read-only'}
                            </Label>
                            <Badge variant='outline' aria-hidden='true' className='font-normal sm:hidden'>
                              {writeAccess[permission.id] ? 'Read & write' : 'Read-only'}
                            </Badge>
                            <Switch
                              id={`permission-${permission.id}`}
                              checked={writeAccess[permission.id] ?? false}
                              onCheckedChange={checked =>
                                setWriteAccess(prev => ({ ...prev, [permission.id]: checked }))
                              }
                            />
                          </div>
                        ) : (
                          <Badge variant='outline' className='font-normal max-sm:ml-11 max-sm:self-start'>
                            Read-only
                          </Badge>
                        )}
                      </li>
                    ))}
                  </ul>
                </Card>
              </fieldset>

              <Separator />

              <fieldset disabled={!isReview}>
                <div className='flex items-center justify-between gap-4'>
                  <Label htmlFor='auto-deploy' className='flex-col items-start gap-0.5'>
                    <span className='text-sm font-medium'>Auto-deploy on push</span>
                    <span className='text-muted-foreground text-xs font-normal'>
                      Deploy the main branch whenever new commits land.
                    </span>
                  </Label>
                  <Switch id='auto-deploy' checked={autoDeploy} onCheckedChange={setAutoDeploy} />
                </div>
              </fieldset>

              <Card className='bg-muted/40 py-3 shadow-none'>
                <CardContent className='flex flex-row items-start gap-2.5 px-3'>
                  <Checkbox
                    id='connect-consent'
                    checked={agreed}
                    disabled={!isReview}
                    onCheckedChange={checked => setAgreed(checked === true)}
                    className='mt-0.5'
                  />
                  <Label
                    htmlFor='connect-consent'
                    className='text-muted-foreground block text-xs leading-tight font-normal'
                  >
                    I authorize Launchpad to access the selected repositories and agree to the{' '}
                    <a href='#' className='text-foreground text-[11px] font-medium underline underline-offset-2'>
                      Terms of Service
                    </a>
                    . You can revoke access anytime from GitHub settings.
                  </Label>
                </CardContent>
              </Card>
            </div>

            <DialogFooter className='bg-muted/30 m-0 flex-col items-stretch justify-between gap-3 border-t px-4 py-4 sm:flex-row sm:items-center sm:px-6'>
              <p className='text-muted-foreground text-xs'>
                {repoCount > 0 ? (
                  <>
                    <span className='text-foreground font-medium'>{repoCount}</span>{' '}
                    {repoCount === 1 ? 'repository' : 'repositories'} selected
                  </>
                ) : (
                  'Select at least one repository'
                )}
              </p>
              <div className='flex items-center gap-2 max-sm:*:flex-1'>
                <DialogClose asChild>
                  <Button variant='outline' disabled={isConnecting}>
                    Cancel
                  </Button>
                </DialogClose>
                <Button disabled={!agreed || repoCount === 0 || isConnecting} onClick={() => setStep('connecting')}>
                  {isConnecting ? (
                    <>
                      <Spinner />
                      Connecting…
                    </>
                  ) : (
                    'Authorize & connect'
                  )}
                </Button>
              </div>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

export default ConnectGitHubDialog
