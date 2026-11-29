'use client'

// React Imports
import { useMemo, useState, type ReactNode } from 'react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Kbd } from '@/components/ui/kbd'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Util Imports
import { cn } from '@/lib/utils'

const CATEGORIES = ['All', 'Communication', 'AI', 'Commerce', 'Social']

const APPS = [
  {
    id: 'slack',
    tint: 'from-pink-600/20 to-pink-600/5 dark:from-pink-400/30 dark:to-pink-400/5',
    category: 'Communication',
    name: 'Slack',
    description: 'Bring team chats together',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/slack-icon.png'
  },
  {
    id: 'gmail',
    tint: 'from-destructive/20 to-destructive/5 dark:from-destructive/30 dark:to-destructive/5',
    category: 'Communication',
    name: 'Gmail',
    description: 'Keep email in one place',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/gmail-icon.png'
  },
  {
    id: 'google-meet',
    tint: 'from-emerald-600/20 to-emerald-600/5 dark:from-emerald-400/30 dark:to-emerald-400/5',
    category: 'Communication',
    name: 'Google Meet',
    description: 'Connect your video meetings',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/meet-icon.png'
  },
  {
    id: 'discord',
    tint: 'from-indigo-600/20 to-indigo-600/5 dark:from-indigo-400/30 dark:to-indigo-400/5',
    category: 'Communication',
    name: 'Discord',
    description: 'Follow community conversations',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/discord-icon.png'
  },
  {
    id: 'cursor',
    tint: 'from-zinc-600/20 to-zinc-600/5 dark:from-zinc-400/30 dark:to-zinc-400/5',
    category: 'AI',
    name: 'Cursor',
    description: 'Bring coding tasks together',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/cursor-icon.png'
  },
  {
    id: 'claude',
    tint: 'from-orange-600/20 to-orange-600/5 dark:from-orange-400/30 dark:to-orange-400/5',
    category: 'AI',
    name: 'Claude',
    description: 'Explore ideas with AI',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/claude-icon.png'
  },
  {
    id: 'openai',
    tint: 'from-violet-600/20 to-violet-600/5 dark:from-violet-400/30 dark:to-violet-400/5',
    category: 'AI',
    name: 'OpenAI',
    description: 'Power your AI workflows',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/codex-icon.png'
  },
  {
    id: 'zapier',
    tint: 'from-amber-600/20 to-amber-600/5 dark:from-amber-400/30 dark:to-amber-400/5',
    category: 'Commerce',
    name: 'Zapier',
    description: 'Connect everyday workflows',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/zapier-icon.png'
  },
  {
    id: 'shopify',
    tint: 'from-lime-600/20 to-lime-600/5 dark:from-lime-400/30 dark:to-lime-400/5',
    category: 'Commerce',
    name: 'Shopify',
    description: 'Follow store orders and sales',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/shopify-icon.png'
  },
  {
    id: 'paypal',
    tint: 'from-sky-600/20 to-sky-600/5 dark:from-sky-400/30 dark:to-sky-400/5',
    category: 'Commerce',
    name: 'PayPal',
    description: 'Keep track of payments',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/paypal-icon.png'
  },
  {
    id: 'youtube',
    tint: 'from-rose-600/20 to-rose-600/5 dark:from-rose-400/30 dark:to-rose-400/5',
    category: 'Social',
    name: 'YouTube',
    description: 'Organize your video content',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/youtube-icon.png'
  },
  {
    id: 'instagram',
    tint: 'from-fuchsia-600/20 to-fuchsia-600/5 dark:from-fuchsia-400/30 dark:to-fuchsia-400/5',
    category: 'Social',
    name: 'Instagram',
    description: 'Follow your social engagement',
    logo: 'https://cdn.shadcnstudio.com/ss-assets/brand-logo/instagram-icon.png'
  }
]

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const AddWorkspaceAppDialog = ({ defaultOpen = false, trigger, className }: Props) => {
  const [open, setOpen] = useState(defaultOpen)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [selectedApp, setSelectedApp] = useState<string | null>('openai')

  const filteredApps = useMemo(() => {
    const query = search.trim().toLowerCase()

    return APPS.filter(
      app =>
        (category === 'All' || app.category === category) &&
        (!query || `${app.name} ${app.description}`.toLowerCase().includes(query))
    )
  }, [search, category])

  const categoryCounts = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matches = APPS.filter(app => !query || `${app.name} ${app.description}`.toLowerCase().includes(query))

    return Object.fromEntries(
      CATEGORIES.map(item => [
        item,
        item === 'All' ? matches.length : matches.filter(app => app.category === item).length
      ])
    )
  }, [search])

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setSearch('')
      setCategory('All')
    }

    setOpen(isOpen)
  }

  const toggleApp = (appId: string) => {
    setSelectedApp(current => (current === appId ? null : appId))
  }

  const handleAddApp = () => {
    if (!selectedApp) return

    handleOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild onClick={() => setOpen(true)}>
        {trigger}
      </DialogTrigger>
      <DialogContent className={cn('gap-4 sm:max-w-2xl', className)}>
        <DialogHeader className='gap-1'>
          <DialogTitle>Add a workspace app</DialogTitle>
          <DialogDescription>
            Choose one source to connect. Showing {filteredApps.length} of {APPS.length} apps.
          </DialogDescription>
        </DialogHeader>

        <InputGroup>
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
          <InputGroupInput placeholder='Search integrations' value={search} onChange={e => setSearch(e.target.value)} />
          <InputGroupAddon align='inline-end'>
            <Kbd>⌘K</Kbd>
          </InputGroupAddon>
        </InputGroup>

        <div className='flex flex-wrap gap-1.5' role='group' aria-label='Filter by category'>
          {CATEGORIES.map(item => (
            <Button
              key={item}
              size='sm'
              variant={category === item ? 'default' : 'outline'}
              aria-pressed={category === item}
              className='h-7 rounded-full px-3 text-xs'
              onClick={() => setCategory(item)}
            >
              {item}
              <span className='tabular-nums opacity-70'>{categoryCounts[item]}</span>
            </Button>
          ))}
        </div>

        <div className='-mx-2 grid h-72 auto-rows-max grid-cols-2 content-start gap-2 overflow-y-auto p-2.5 [scrollbar-width:none] sm:h-108 sm:grid-cols-4 [&::-webkit-scrollbar]:hidden'>
          {filteredApps.length === 0 && (
            <div
              role='status'
              className='col-span-full flex flex-col items-center gap-2 rounded-lg border border-dashed px-6 py-10 text-center'
            >
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='SearchIcon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
                className='text-muted-foreground mb-1 size-6'
              />
              <p className='text-sm font-medium'>No apps found</p>
              <p className='text-muted-foreground text-sm'>Try a different name, description or category.</p>
              <Button
                variant='outline'
                size='sm'
                onClick={() => {
                  setSearch('')
                  setCategory('All')
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
          {filteredApps.map(app => {
            const isSelected = selectedApp === app.id

            return (
              <Card
                key={app.id}
                role='button'
                aria-pressed={isSelected}
                tabIndex={0}
                onClick={() => toggleApp(app.id)}
                onKeyDown={e => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    toggleApp(app.id)
                  }
                }}
                className={cn(
                  'group/app bg-card relative min-h-fit shrink-0 cursor-pointer gap-0 overflow-hidden border p-0 shadow-xs ring-0 transition-all duration-200 outline-none',
                  'focus-visible:ring-ring/50 hover:-translate-y-0.5 hover:shadow-md focus-visible:ring-2',
                  isSelected ? 'border-foreground shadow-md' : 'border-border hover:border-foreground/40'
                )}
              >
                <div className={cn('relative h-16 overflow-hidden bg-linear-to-br sm:h-20', app.tint)}>
                  <img
                    src={`${app.logo}?width=160&format=auto`}
                    alt=''
                    aria-hidden='true'
                    loading='lazy'
                    width={80}
                    height={80}
                    className={cn(
                      'pointer-events-none absolute top-1/2 left-[72%] size-14 -translate-x-1/2 -translate-y-1/2 -rotate-12 object-contain opacity-25 transition-transform duration-300 group-hover/app:scale-110 group-hover/app:-rotate-6 sm:size-16',
                      isSelected && 'scale-110 -rotate-6 opacity-35'
                    )}
                  />
                  <div className='absolute inset-x-3 top-3 flex items-start justify-between'>
                    <div className='bg-background flex size-9 items-center justify-center rounded-lg shadow-sm ring-1 ring-black/5 dark:ring-white/10'>
                      <Avatar size='sm' className='shrink-0 rounded-sm bg-transparent *:rounded-sm after:border-0'>
                        <AvatarImage src={app.logo} alt={app.name} className='object-contain' />
                        <AvatarFallback className='bg-muted text-muted-foreground rounded-sm'>
                          {app.name.slice(0, 2)}
                        </AvatarFallback>
                      </Avatar>
                    </div>

                    <Checkbox
                      checked={isSelected}
                      tabIndex={-1}
                      aria-hidden='true'
                      className={cn(
                        'pointer-events-none size-5 rounded-full shadow-none transition-colors outline-none focus-visible:ring-0',
                        isSelected
                          ? 'border-foreground bg-foreground text-background'
                          : 'bg-background/70 border-foreground/25 group-hover/app:border-foreground/60'
                      )}
                    />
                  </div>
                </div>

                <div className='px-2.5 py-2'>
                  <p className='truncate text-sm font-medium'>{app.name}</p>
                  <p className='text-muted-foreground truncate text-xs'>{app.description}</p>
                </div>
              </Card>
            )
          })}
        </div>

        <DialogFooter>
          <Button className='w-full' disabled={!selectedApp} onClick={handleAddApp}>
            <IconPlaceholder
              lucide='PlusIcon'
              tabler='IconPlus'
              hugeicons='PlusSignIcon'
              phosphor='PlusIcon'
              remixicon='RiAddLine'
              className='size-4'
            />
            Add app
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default AddWorkspaceAppDialog
