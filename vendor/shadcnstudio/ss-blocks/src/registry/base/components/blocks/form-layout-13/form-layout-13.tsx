'use client'

// React Imports
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import ContributionHeatmap from './contribution-heatmap'
import PrivacyTab from './privacy-tab'
import ProfileTab from './profile-tab'
import RepositoriesTab from './repositories-tab'

// Util Imports
import { cn } from '@/lib/utils'

// Data Imports
import {
  availabilityOptions,
  buildHeatmap,
  defaultProfile,
  fieldIds,
  isUsernameTaken,
  languageShare,
  profileSchema,
  visibilityOptions,
  type ActivityType,
  type HeatmapYear,
  type ProfileErrors,
  type ProfileValues,
  type UpdateProfile
} from './profile-data'

type TabKey = 'profile' | 'repositories' | 'security'

const tabs = [
  {
    value: 'profile',
    label: 'Profile',
    icon: (
      <IconPlaceholder
        lucide='UserIcon'
        tabler='IconUser'
        hugeicons='UserIcon'
        phosphor='UserIcon'
        remixicon='RiUserLine'
        className='size-4'
      />
    )
  },
  {
    value: 'repositories',
    label: 'Repositories',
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
  },
  {
    value: 'security',
    label: 'Security',
    icon: (
      <IconPlaceholder
        lucide='ShieldCheckIcon'
        tabler='IconShieldCheck'
        hugeicons='ShieldCheck'
        phosphor='ShieldCheckIcon'
        remixicon='RiShieldKeyholeLine'
        className='size-4'
      />
    )
  }
] as const

const achievements = [
  {
    name: 'Pull Shark',
    detail: '24 merged PRs',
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
    name: 'Quickdraw',
    detail: 'Closed within 5 min',
    icon: (
      <IconPlaceholder
        lucide='ZapIcon'
        tabler='IconBolt'
        hugeicons='FlashIcon'
        phosphor='LightningIcon'
        remixicon='RiFlashlightLine'
        className='size-4'
      />
    )
  },
  {
    name: 'Galaxy Brain',
    detail: '16 accepted answers',
    icon: (
      <IconPlaceholder
        lucide='SparklesIcon'
        tabler='IconSparkles'
        hugeicons='SparklesIcon'
        phosphor='SparkleIcon'
        remixicon='RiSparkling2Line'
        className='size-4'
      />
    )
  },
  {
    name: 'Veteran',
    detail: '5+ years on DevHub',
    icon: (
      <IconPlaceholder
        lucide='AwardIcon'
        tabler='IconAward'
        hugeicons='StarAward02Icon'
        phosphor='MedalIcon'
        remixicon='RiAwardLine'
        className='size-4'
      />
    )
  }
]

const copiedClassName = 'text-emerald-600 dark:text-emerald-400'

const FormLayout = () => {
  const [profile, setProfile] = useState(defaultProfile)
  const [saved, setSaved] = useState(defaultProfile)
  const [errors, setErrors] = useState<ProfileErrors>({})
  const [tab, setTab] = useState<TabKey>('profile')
  const [year, setYear] = useState<HeatmapYear>('2026')
  const [activityType, setActivityType] = useState<ActivityType>('commits')
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState<string | null>(null)
  const [updatedAt, setUpdatedAt] = useState('Updated 3h ago')
  const [focusTarget, setFocusTarget] = useState<string | null>(null)
  const saveTimeout = useRef<number>(0)

  const isDirty = useMemo(() => JSON.stringify(profile) !== JSON.stringify(saved), [profile, saved])

  const heatmap = useMemo(
    () => buildHeatmap(year, activityType, profile.showPrivateContributions),
    [year, activityType, profile.showPrivateContributions]
  )

  const checklist = [
    { label: 'Add a profile photo', done: profile.avatar !== '', tab: 'profile', target: fieldIds.avatar },
    { label: 'Write a headline', done: profile.headline.trim() !== '', tab: 'profile', target: fieldIds.headline },
    {
      label: 'Write a bio of 40+ characters',
      done: profile.bio.trim().length >= 40,
      tab: 'profile',
      target: fieldIds.bio
    },
    { label: 'List at least 3 skills', done: profile.skills.length >= 3, tab: 'profile', target: fieldIds.skills },
    {
      label: 'Add a website or location',
      done: profile.website.trim() !== '' || profile.location.trim() !== '',
      tab: 'profile',
      target: fieldIds.website
    },
    { label: 'Pin a repository', done: profile.pinnedRepos.length > 0, tab: 'repositories', target: fieldIds.pinned },
    {
      label: 'Connect a source account',
      done: Object.values(profile.connections).some(Boolean),
      tab: 'repositories',
      target: fieldIds.connect
    }
  ] as const

  const strength = Math.round((checklist.filter(item => item.done).length / checklist.length) * 100)
  const availability = availabilityOptions.find(option => option.value === profile.availability)
  const visibility = visibilityOptions.find(option => option.value === profile.visibility)
  const errorCount = Object.keys(errors).length

  useEffect(() => {
    if (copied === null) return

    const timeout = window.setTimeout(() => setCopied(null), 2000)

    return () => window.clearTimeout(timeout)
  }, [copied])

  useEffect(() => () => window.clearTimeout(saveTimeout.current), [])

  useEffect(() => {
    if (focusTarget === null) return

    const frame = window.requestAnimationFrame(() => {
      const element = document.getElementById(focusTarget)

      element?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      element?.focus({ preventScroll: true })
      setFocusTarget(null)
    })

    return () => window.cancelAnimationFrame(frame)
  }, [focusTarget, tab])

  const update = useCallback<UpdateProfile>((key, value) => {
    setProfile(current => ({ ...current, [key]: value }))
    setErrors(current => {
      if (!(key in current)) return current

      const next = { ...current }

      delete next[key]

      return next
    })
  }, [])

  const goToField = (item: (typeof checklist)[number]) => {
    setTab(item.tab)
    setFocusTarget(item.target)
  }

  const copyText = async (label: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(label)
    } catch {
      setCopied(null)
    }
  }

  const handleDiscard = () => {
    if (profile.avatar.startsWith('blob:') && profile.avatar !== saved.avatar) URL.revokeObjectURL(profile.avatar)
    setProfile(saved)
    setErrors({})
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (saving || !isDirty) return

    const result = profileSchema.safeParse(profile)
    const nextErrors: ProfileErrors = {}

    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = issue.path[0] as keyof ProfileValues

        if (!nextErrors[key]) nextErrors[key] = issue.message
      }
    }

    if (!nextErrors.username && profile.username !== saved.username && isUsernameTaken(profile.username)) {
      nextErrors.username = 'That username is already taken.'
    }

    if (!result.success || Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setTab('profile')

      return
    }

    setErrors({})
    setSaving(true)
    saveTimeout.current = window.setTimeout(() => {
      setProfile(result.data)
      setSaved(result.data)
      setUpdatedAt('Updated just now')
      setSaving(false)
    }, 700)
  }

  return (
    <form onSubmit={handleSubmit} noValidate aria-label='Developer profile settings' className='flex flex-col gap-6'>
      <Card className='from-primary/10 to-card gap-0 bg-linear-to-b py-0'>
        <CardContent className='gap-0 space-y-2! p-5'>
          <div className='flex flex-wrap items-center justify-between gap-4'>
            <div className='flex items-center gap-4'>
              <div className='relative w-fit shrink-0'>
                {profile.avatar ? (
                  <Avatar className='size-20'>
                    <AvatarImage src={profile.avatar} alt={`${profile.firstName} ${profile.lastName}`} />
                    <AvatarFallback>
                      <IconPlaceholder
                        lucide='UserIcon'
                        tabler='IconUser'
                        hugeicons='UserIcon'
                        phosphor='UserIcon'
                        remixicon='RiUserLine'
                        className='size-9'
                      />
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <span className='bg-muted text-muted-foreground flex size-20 shrink-0 items-center justify-center rounded-full border'>
                    <IconPlaceholder
                      lucide='UserIcon'
                      tabler='IconUser'
                      hugeicons='UserIcon'
                      phosphor='UserIcon'
                      remixicon='RiUserLine'
                      className='size-9'
                    />
                  </span>
                )}
                <span
                  className={cn(
                    'ring-card absolute right-0.5 bottom-0.5 size-4 rounded-full ring-2',
                    availability?.dot
                  )}
                  role='img'
                  aria-label={availability?.label}
                />
              </div>
              <div className=''>
                <h2 className='truncate text-2xl font-semibold'>
                  {profile.firstName} {profile.lastName}
                </h2>
                <p className='text-muted-foreground truncate text-sm'>@{profile.username}</p>
              </div>
            </div>
            <div className='flex flex-wrap items-center gap-2'>
              <Badge
                variant='outline'
                className='bg-background/50 dark:bg-background/50 h-8 gap-1.5 rounded-full px-3 text-sm font-medium shadow-xs'
              >
                {profile.visibility === 'public' ? (
                  <IconPlaceholder
                    lucide='GlobeIcon'
                    tabler='IconWorld'
                    hugeicons='Globe02Icon'
                    phosphor='GlobeIcon'
                    remixicon='RiGlobalLine'
                    className='size-4'
                  />
                ) : (
                  <IconPlaceholder
                    lucide='LockIcon'
                    tabler='IconLock'
                    hugeicons='SquareLock02Icon'
                    phosphor='LockIcon'
                    remixicon='RiLockLine'
                    className='size-4'
                  />
                )}
                {visibility?.label}
              </Badge>
              <Button
                type='button'
                variant='outline'
                className='bg-background/50 dark:bg-background/50 h-8 gap-1.5 rounded-full px-3 text-sm font-medium'
                onClick={() => copyText('link', `https://devhub.dev/${saved.username}`)}
              >
                {copied === 'link' ? (
                  <IconPlaceholder
                    lucide='CheckIcon'
                    tabler='IconCheck'
                    hugeicons='Tick02Icon'
                    phosphor='CheckIcon'
                    remixicon='RiCheckLine'
                    className={cn('size-4', copied === 'link' && copiedClassName)}
                  />
                ) : (
                  <IconPlaceholder
                    lucide='LinkIcon'
                    tabler='IconLink'
                    hugeicons='Link01Icon'
                    phosphor='LinkIcon'
                    remixicon='RiLink'
                    className={cn('size-4', copied === 'link' && copiedClassName)}
                  />
                )}
                {copied === 'link' ? 'Link copied' : 'Copy profile link'}
              </Button>
            </div>
          </div>

          <div className='space-y-3'>
            {profile.headline && <p className='text-sm'>{profile.headline}</p>}
            <ul className='text-muted-foreground flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm'>
              {profile.company && (
                <li className='flex items-center gap-1.5'>
                  <IconPlaceholder
                    lucide='Building2Icon'
                    tabler='IconBuilding'
                    hugeicons='Building02Icon'
                    phosphor='BuildingIcon'
                    remixicon='RiBuilding4Line'
                    className='size-4'
                  />
                  {profile.company}
                </li>
              )}
              {profile.location && (
                <li className='flex items-center gap-1.5'>
                  <IconPlaceholder
                    lucide='MapPinIcon'
                    tabler='IconMapPin'
                    hugeicons='Location01Icon'
                    phosphor='MapPinIcon'
                    remixicon='RiMapPinLine'
                    className='size-4'
                  />
                  {profile.location}
                </li>
              )}
              <li className='flex items-center gap-1.5'>
                <IconPlaceholder
                  lucide='ClockIcon'
                  tabler='IconClock'
                  hugeicons='Clock01Icon'
                  phosphor='ClockIcon'
                  remixicon='RiTimeLine'
                  className='size-4'
                />
                {profile.timezone}
              </li>
              <li className='flex items-center gap-1.5'>
                <IconPlaceholder
                  lucide='UsersIcon'
                  tabler='IconUsers'
                  hugeicons='UserMultiple03Icon'
                  phosphor='UsersIcon'
                  remixicon='RiGroupLine'
                  className='size-4'
                />
                <span>
                  <strong className='text-foreground font-semibold'>1.2k</strong> followers ·{' '}
                  <strong className='text-foreground font-semibold'>184</strong> following
                </span>
              </li>
            </ul>
            {profile.skills.length > 0 && (
              <ul aria-label='Skills' className='flex flex-wrap gap-1.5'>
                {profile.skills.map(skill => (
                  <li key={skill}>
                    <Badge variant='outline' className='h-6 px-2 text-xs font-normal'>
                      {skill}
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>

      <ContributionHeatmap
        data={heatmap}
        year={year}
        type={activityType}
        includePrivate={profile.showPrivateContributions}
        showOverview={profile.showActivityOverview}
        onYearChange={setYear}
        onTypeChange={setActivityType}
      />

      <Tabs value={tab} onValueChange={value => setTab(String(value) as TabKey)} className='gap-6'>
        <TabsList className='h-9! border'>
          {tabs.map(item => (
            <TabsTrigger
              key={item.value}
              value={item.value}
              className='h-auto flex-none gap-2 px-3 text-sm font-medium data-active:shadow-sm'
            >
              {item.icon}
              {item.label}
              {item.value === 'profile' && errorCount > 0 && (
                <span className='bg-destructive size-1.5 rounded-full' role='img' aria-label='Has errors' />
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        <div className='grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]'>
          <div className=''>
            <TabsContent value='profile'>
              <ProfileTab profile={profile} savedUsername={saved.username} errors={errors} update={update} />
            </TabsContent>
            <TabsContent value='repositories'>
              <RepositoriesTab profile={profile} update={update} />
            </TabsContent>
            <TabsContent value='security'>
              <PrivacyTab profile={profile} update={update} />
            </TabsContent>
          </div>

          <aside aria-label='Profile summary' className='grid gap-4 md:grid-cols-2 lg:sticky lg:top-6 lg:grid-cols-1'>
            <Card className='bg-muted/50 h-full gap-0 py-0'>
              <CardHeader className='px-4 py-3'>
                <CardTitle className='flex items-center justify-between text-base font-semibold'>
                  Profile Strength
                  <span className='text-primary tabular-nums'>{strength}%</span>
                </CardTitle>
                <CardDescription>Complete your profile to stand out.</CardDescription>
              </CardHeader>
              <CardContent className='flex-1 gap-0 px-3 pb-3'>
                <div className='bg-background flex h-full flex-col justify-between gap-3 rounded-lg border p-4'>
                  <div
                    role='progressbar'
                    aria-label='Profile strength'
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={strength}
                    className='bg-muted h-2 overflow-hidden rounded-full'
                  >
                    <div
                      className='bg-primary h-full rounded-full transition-[width]'
                      style={{ width: `${strength}%` }}
                    />
                  </div>
                  <ul role='list' className='contents'>
                    {checklist.map(item => (
                      <li key={item.label} role='listitem' className='flex items-center gap-2 text-sm'>
                        {item.done ? (
                          <IconPlaceholder
                            lucide='CircleCheckIcon'
                            tabler='IconCircleCheck'
                            hugeicons='CheckmarkCircle02Icon'
                            phosphor='CheckCircleIcon'
                            remixicon='RiCheckboxCircleLine'
                            className={cn('size-4 shrink-0', item.done ? copiedClassName : 'text-muted-foreground')}
                          />
                        ) : (
                          <IconPlaceholder
                            lucide='PlusIcon'
                            tabler='IconPlus'
                            hugeicons='PlusSignIcon'
                            phosphor='PlusIcon'
                            remixicon='RiAddLine'
                            className={cn('size-4 shrink-0', item.done ? copiedClassName : 'text-muted-foreground')}
                          />
                        )}
                        {item.done ? (
                          <span className='text-muted-foreground line-through'>{item.label}</span>
                        ) : (
                          <button
                            type='button'
                            onClick={() => goToField(item)}
                            className='hover:text-primary focus-visible:outline-ring text-left underline-offset-4 hover:underline focus-visible:outline-2'
                          >
                            {item.label}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card className='bg-muted/50 h-full gap-0 py-0'>
              <CardHeader className='px-4 py-3'>
                <CardTitle className='text-base font-semibold'>Top Languages</CardTitle>
                <CardDescription>Across your public repositories.</CardDescription>
              </CardHeader>
              <CardContent className='flex-1 gap-0 px-3 pb-3'>
                <div className='bg-background flex h-full flex-col justify-between gap-3 rounded-lg border p-4'>
                  <div className='flex h-2 gap-0.5 overflow-hidden rounded-full' aria-hidden='true'>
                    {languageShare.map(language => (
                      <span
                        key={language.name}
                        className={cn('h-full', language.bar)}
                        style={{ width: `${language.share}%` }}
                      />
                    ))}
                  </div>
                  <ul role='list' className='contents'>
                    {languageShare.map(language => (
                      <li key={language.name} role='listitem' className='flex items-center justify-between text-sm'>
                        <span className='flex items-center gap-2'>
                          <span className={cn('size-2.5 rounded-full', language.bar)} />
                          {language.name}
                        </span>
                        <span className='text-muted-foreground tabular-nums'>{language.share}%</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>

            {profile.showAchievements && (
              <Card className='bg-muted/50 h-full gap-0 py-0'>
                <CardHeader className='px-4 py-3'>
                  <CardTitle className='text-base font-semibold'>Achievements</CardTitle>
                  <CardDescription>Shown on your public profile.</CardDescription>
                </CardHeader>
                <CardContent className='flex-1 gap-0 px-3 pb-3!'>
                  <ul className='grid h-full auto-rows-fr grid-cols-2 gap-2'>
                    {achievements.map(achievement => (
                      <li
                        key={achievement.name}
                        className='bg-background flex flex-col items-start gap-2 rounded-lg border p-3'
                      >
                        <span className='bg-primary/10 text-primary flex size-8 items-center justify-center rounded-md'>
                          {achievement.icon}
                        </span>
                        <span className='space-y-0.5'>
                          <span className='block text-sm font-medium'>{achievement.name}</span>
                          <span className='text-muted-foreground block text-xs'>{achievement.detail}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card className='bg-muted/50 h-full gap-0 py-0'>
              <CardHeader className='px-4 py-3'>
                <CardTitle className='text-base font-semibold'>Account Details</CardTitle>
                <CardDescription>Stable identifiers and timestamps.</CardDescription>
              </CardHeader>
              <CardContent className='flex-1 gap-0 px-3 pb-3'>
                <dl className='bg-background flex h-full flex-col divide-y rounded-lg border'>
                  <div className='flex flex-1 items-center justify-between gap-3 p-3'>
                    <div>
                      <dt className='text-muted-foreground text-xs'>User ID</dt>
                      <dd className='text-sm font-medium'>usr_8R4m…KX92</dd>
                    </div>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon-sm'
                      aria-label={copied === 'id' ? 'User ID copied' : 'Copy user ID'}
                      onClick={() => copyText('id', 'usr_8R4m2Hq7ZtKX92')}
                    >
                      {copied === 'id' ? (
                        <IconPlaceholder
                          lucide='CheckIcon'
                          tabler='IconCheck'
                          hugeicons='Tick02Icon'
                          phosphor='CheckIcon'
                          remixicon='RiCheckLine'
                          className={cn('size-4', copied === 'id' && copiedClassName)}
                        />
                      ) : (
                        <IconPlaceholder
                          lucide='CopyIcon'
                          tabler='IconCopy'
                          hugeicons='CopyIcon'
                          phosphor='CopyIcon'
                          remixicon='RiFileCopyLine'
                          className={cn('size-4', copied === 'id' && copiedClassName)}
                        />
                      )}
                    </Button>
                  </div>
                  <div className='flex flex-1 flex-col justify-center p-3'>
                    <dt className='text-muted-foreground text-xs'>Member since</dt>
                    <dd className='text-sm font-medium'>March 18, 2026</dd>
                  </div>
                  <div className='flex flex-1 flex-col justify-center p-3'>
                    <dt className='text-muted-foreground text-xs'>Profile</dt>
                    <dd className='text-sm font-medium'>{updatedAt}</dd>
                  </div>
                </dl>
              </CardContent>
            </Card>
          </aside>
        </div>
      </Tabs>

      <div className='flex flex-col-reverse gap-3 border-t pt-6 sm:flex-row sm:items-center sm:justify-between'>
        <p className={cn('text-sm', errorCount > 0 ? 'text-destructive' : 'text-muted-foreground')} aria-live='polite'>
          {errorCount > 0
            ? `Fix ${errorCount} ${errorCount === 1 ? 'field' : 'fields'} to save your profile.`
            : isDirty
              ? 'You have unsaved changes.'
              : 'All changes are saved.'}
        </p>
        <div className='flex flex-col-reverse gap-2 sm:flex-row'>
          <Button type='button' variant='outline' onClick={handleDiscard} disabled={!isDirty || saving}>
            Discard
          </Button>
          <Button type='submit' disabled={!isDirty || saving}>
            {saving ? 'Saving…' : 'Save changes'}
          </Button>
        </div>
      </div>
    </form>
  )
}

export default FormLayout
