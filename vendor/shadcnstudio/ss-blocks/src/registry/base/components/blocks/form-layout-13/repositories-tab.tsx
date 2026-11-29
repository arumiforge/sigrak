'use client'

// React Imports
import { useEffect, useId, useState, type ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { FormSection } from './form-section'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  accountOptions,
  formatStars,
  fieldIds,
  formatUpdated,
  maxPinned,
  repositories,
  type ProfileValues,
  type UpdateProfile
} from './profile-data'

type AccountKey = (typeof accountOptions)[number]['key']

const accountLogos: Record<AccountKey, ReactNode> = {
  github: (
    <>
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-icon.png?width=40&format=auto'
        alt=''
        aria-hidden='true'
        loading='lazy'
        className='size-5 dark:hidden'
      />
      <img
        src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/github-white.png?width=40&format=auto'
        alt=''
        aria-hidden='true'
        loading='lazy'
        className='hidden size-5 dark:block'
      />
    </>
  ),
  reddit: (
    <img
      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/reddit-icon.png?width=40&format=auto'
      alt=''
      aria-hidden='true'
      loading='lazy'
      className='size-5'
    />
  ),
  google: (
    <img
      src='https://cdn.shadcnstudio.com/ss-assets/brand-logo/google-icon.png?width=40&format=auto'
      alt=''
      aria-hidden='true'
      loading='lazy'
      className='size-5'
    />
  )
}

type Props = {
  profile: ProfileValues
  update: UpdateProfile
}

type Sort = 'stars' | 'updated' | 'name'

const sortOptions: { value: Sort; label: string }[] = [
  { value: 'stars', label: 'Most starred' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'name', label: 'Name (A–Z)' }
]

const sortItems = sortOptions.map(option => ({ value: option.value, label: option.label }))

const RepositoriesTab = ({ profile, update }: Props) => {
  const id = useId()
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<Sort>('stars')
  const [pending, setPending] = useState<string | null>(null)

  useEffect(() => {
    if (pending === null) return

    const timeout = window.setTimeout(() => {
      const key = pending as keyof ProfileValues['connections']

      update('connections', { ...profile.connections, [key]: !profile.connections[key] })
      setPending(null)
    }, 700)

    return () => window.clearTimeout(timeout)
  }, [pending, profile.connections, update])

  const visibleRepositories = repositories
    .filter(repo =>
      `${repo.name} ${repo.description} ${repo.language}`.toLowerCase().includes(query.trim().toLowerCase())
    )
    .sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      if (sort === 'updated') return a.updatedDays - b.updatedDays

      return b.stars - a.stars
    })

  const limitReached = profile.pinnedRepos.length >= maxPinned

  const togglePin = (name: string, pinned: boolean) =>
    update('pinnedRepos', pinned ? [...profile.pinnedRepos, name] : profile.pinnedRepos.filter(repo => repo !== name))

  return (
    <div className='space-y-6'>
      <FormSection
        title='Pinned Repositories'
        description='Choose the work you want at the top of your profile.'
        action={
          <Badge variant='outline' className='h-6 gap-1 px-2 text-xs font-normal tabular-nums'>
            <IconPlaceholder
              lucide='PinIcon'
              tabler='IconPin'
              hugeicons='PinIcon'
              phosphor='PushPinIcon'
              remixicon='RiPushpinLine'
              className='size-3'
            />
            {profile.pinnedRepos.length}/{maxPinned} pinned
          </Badge>
        }
      >
        <div className='flex flex-wrap items-center gap-3 p-3'>
          <InputGroup className='h-9 min-w-48 flex-1'>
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
              id={fieldIds.pinned}
              aria-label='Search repositories'
              placeholder='Search repositories'
              value={query}
              onChange={event => setQuery(event.target.value)}
            />
          </InputGroup>
          <Select
            items={sortItems}
            value={sort}
            onValueChange={value => {
              if (value) setSort(value as Sort)
            }}
          >
            <SelectTrigger aria-label='Sort repositories' className='h-9 w-44 px-3 data-[size=default]:h-9'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent className='border-input border ring-0'>
              <SelectGroup className='p-1'>
                {sortOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {visibleRepositories.length === 0 ? (
          <div className='text-muted-foreground flex flex-col items-center gap-2 p-8 text-center text-sm'>
            <IconPlaceholder
              lucide='SearchIcon'
              tabler='IconSearch'
              hugeicons='SearchIcon'
              phosphor='MagnifyingGlassIcon'
              remixicon='RiSearchLine'
              className='size-6'
            />
            <p>No repositories match “{query.trim()}”.</p>
            <Button type='button' variant='outline' size='sm' onClick={() => setQuery('')}>
              Clear search
            </Button>
          </div>
        ) : (
          visibleRepositories.map(repo => {
            const pinned = profile.pinnedRepos.includes(repo.name)
            const disabled = !pinned && limitReached

            return (
              <div key={repo.name} className={cn('flex items-start gap-3 p-4', disabled && 'opacity-60')}>
                <Checkbox
                  id={`${id}-${repo.name}`}
                  checked={pinned}
                  disabled={disabled}
                  onCheckedChange={checked => togglePin(repo.name, checked === true)}
                  className='mt-1 size-4 rounded-sm'
                />
                <label htmlFor={`${id}-${repo.name}`} className='flex-1 space-y-1.5'>
                  <span className='flex flex-wrap items-center gap-2'>
                    <span className='text-sm font-semibold'>{repo.name}</span>
                    <Badge variant='outline' className='h-5 px-1.5 text-xs font-normal'>
                      {repo.visibility}
                    </Badge>
                  </span>
                  <span className='text-muted-foreground block text-sm leading-5'>{repo.description}</span>
                  <span className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1 text-xs'>
                    <span className='flex items-center gap-1.5'>
                      <span className={cn('size-2.5 rounded-full', repo.languageDot)} />
                      {repo.language}
                    </span>
                    <span className='flex items-center gap-1'>
                      <IconPlaceholder
                        lucide='StarIcon'
                        tabler='IconStar'
                        hugeicons='StarIcon'
                        phosphor='StarIcon'
                        remixicon='RiStarLine'
                        className='size-3.5'
                      />
                      {formatStars(repo.stars)}
                    </span>
                    <span className='flex items-center gap-1'>
                      <IconPlaceholder
                        lucide='GitBranchIcon'
                        tabler='IconGitBranch'
                        hugeicons='GitBranchIcon'
                        phosphor='GitBranchIcon'
                        remixicon='RiGitBranchLine'
                        className='size-3.5'
                      />
                      {repo.forks}
                    </span>
                    <span>{formatUpdated(repo.updatedDays)}</span>
                  </span>
                </label>
              </div>
            )
          })
        )}
        {limitReached && (
          <p role='status' className='text-muted-foreground p-3 text-xs'>
            You’ve pinned the maximum of {maxPinned}. Unpin one to choose another.
          </p>
        )}
      </FormSection>

      <FormSection title='Connected Accounts' description='Sources that feed your contribution activity.'>
        {accountOptions.map(account => {
          const connected = profile.connections[account.key]
          const busy = pending === account.key

          return (
            <div key={account.key} className='flex items-center gap-3 p-4'>
              <span className='bg-muted flex size-10 shrink-0 items-center justify-center rounded-lg text-xs font-semibold'>
                {accountLogos[account.key]}
              </span>
              <div className='min-w-0 flex-1'>
                <p className='flex items-center gap-2 text-sm font-semibold'>
                  {account.name}
                  {connected && (
                    <Badge
                      variant='outline'
                      className='h-5 gap-1 border-emerald-500/30 bg-emerald-500/10 px-1.5 text-xs font-normal text-emerald-700 dark:text-emerald-400'
                    >
                      <IconPlaceholder
                        lucide='CheckIcon'
                        tabler='IconCheck'
                        hugeicons='Tick02Icon'
                        phosphor='CheckIcon'
                        remixicon='RiCheckLine'
                        className='size-3'
                      />
                      Connected
                    </Badge>
                  )}
                </p>
                <p className='text-muted-foreground text-sm'>{account.description}</p>
              </div>
              <Button
                id={account.key === 'github' ? fieldIds.connect : undefined}
                type='button'
                variant={connected ? 'outline' : 'default'}
                size='sm'
                disabled={pending !== null}
                onClick={() => setPending(account.key)}
                aria-label={`${connected ? 'Disconnect' : 'Connect'} ${account.name}`}
                className='shrink-0 sm:min-w-28'
              >
                {busy && <Spinner className='size-4' />}
                {busy ? (connected ? 'Disconnecting' : 'Connecting') : connected ? 'Disconnect' : 'Connect'}
              </Button>
            </div>
          )
        })}
      </FormSection>
    </div>
  )
}

export default RepositoriesTab
