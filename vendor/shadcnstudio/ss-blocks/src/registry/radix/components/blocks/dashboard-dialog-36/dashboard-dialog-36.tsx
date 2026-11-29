'use client'

// React Imports
import { useState, type ReactNode } from 'react'

// Component Imports
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from '@/components/ui/input-group'
import { Kbd, KbdGroup } from '@/components/ui/kbd'
import { Separator } from '@/components/ui/separator'
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

// Util Imports
import { cn } from '@/lib/utils'

type Permission = {
  label: string
  description: string
  roles: string[]
}

type PermissionGroup = {
  title: string
  permissions: Permission[]
}

const ALL_ROLES = 'All roles'
const ROLE_FILTERS = ['All', 'Owner', 'Admin', 'Editor', 'Viewer']

const PERMISSION_GROUPS: PermissionGroup[] = [
  {
    title: 'Content',
    permissions: [
      { label: 'View pages', description: 'Open and read every published page.', roles: [ALL_ROLES] },
      { label: 'Create pages', description: 'Start new pages and drafts.', roles: ['Owner', 'Admin', 'Editor'] },
      {
        label: 'Edit pages',
        description: 'Change the content of existing pages.',
        roles: ['Owner', 'Admin', 'Editor']
      },
      { label: 'Publish pages', description: 'Push drafts live to your site.', roles: ['Owner', 'Admin'] },
      { label: 'Delete pages', description: 'Permanently remove pages and history.', roles: ['Owner', 'Admin'] }
    ]
  },
  {
    title: 'Members',
    permissions: [
      { label: 'View member list', description: 'See who belongs to this workspace.', roles: [ALL_ROLES] },
      { label: 'Invite members', description: 'Send invitations by email or link.', roles: ['Owner', 'Admin'] },
      { label: 'Remove members', description: 'Revoke access for any member.', roles: ['Owner', 'Admin'] },
      { label: 'Manage guest access', description: 'Control what external guests can see.', roles: ['Owner', 'Admin'] },
      { label: 'Change member roles', description: 'Promote or demote other members.', roles: ['Owner'] }
    ]
  },
  {
    title: 'Billing',
    permissions: [
      { label: 'View invoices', description: 'Browse and download past invoices.', roles: ['Owner', 'Admin'] },
      { label: 'Download usage reports', description: 'Export seat and usage statistics.', roles: ['Owner', 'Admin'] },
      { label: 'Manage tax details', description: 'Edit VAT and company information.', roles: ['Owner'] },
      { label: 'Update payment method', description: 'Change the card on file.', roles: ['Owner'] },
      { label: 'Change subscription plan', description: 'Upgrade, downgrade or cancel.', roles: ['Owner'] }
    ]
  },
  {
    title: 'Workspace',
    permissions: [
      {
        label: 'View analytics',
        description: 'See traffic and engagement reports.',
        roles: ['Owner', 'Admin', 'Editor']
      },
      { label: 'Connect integrations', description: 'Link third-party apps and tools.', roles: ['Owner', 'Admin'] },
      { label: 'Create API keys', description: 'Generate keys with workspace access.', roles: ['Owner', 'Admin'] },
      { label: 'Export all data', description: 'Download a full archive of your data.', roles: ['Owner'] },
      { label: 'Delete workspace', description: 'Erase the workspace and everything in it.', roles: ['Owner'] }
    ]
  }
]

const TOTAL_PERMISSIONS = PERMISSION_GROUPS.reduce((total, group) => total + group.permissions.length, 0)

type Props = {
  trigger: ReactNode
  defaultOpen?: boolean
  className?: string
}

const RolesPermissionsSheet = ({ defaultOpen = false, trigger, className }: Props) => {
  // States
  const [query, setQuery] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')
  const [collapsedGroups, setCollapsedGroups] = useState<string[]>([])
  const [expandedPermission, setExpandedPermission] = useState<string | null>(null)

  // Vars
  const normalizedQuery = query.trim().toLowerCase()
  const hasFilters = normalizedQuery !== '' || roleFilter !== 'All'

  const visibleGroups = PERMISSION_GROUPS.map(group => ({
    ...group,
    permissions: group.permissions.filter(
      permission =>
        permission.label.toLowerCase().includes(normalizedQuery) &&
        (roleFilter === 'All' || permission.roles.includes(roleFilter) || permission.roles.includes(ALL_ROLES))
    )
  })).filter(group => group.permissions.length > 0)

  const visibleCount = visibleGroups.reduce((total, group) => total + group.permissions.length, 0)

  const clearFilters = () => {
    setQuery('')
    setRoleFilter('All')
  }

  const toggleGroup = (title: string) => {
    setCollapsedGroups(prev => (prev.includes(title) ? prev.filter(item => item !== title) : [...prev, title]))
  }

  const handleOpenChange = () => {
    clearFilters()
    setCollapsedGroups([])
    setExpandedPermission(null)
  }

  return (
    <Sheet defaultOpen={defaultOpen} onOpenChange={handleOpenChange}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent className={cn('gap-0 p-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md', className)}>
        <SheetHeader className='gap-1 px-5 pt-5 pb-4'>
          <SheetTitle className='text-lg font-semibold'>Roles &amp; Permissions</SheetTitle>
          <SheetDescription>See what each workspace role is allowed to do.</SheetDescription>
        </SheetHeader>

        <div className='space-y-3 px-5 pb-4'>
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
            <InputGroupInput
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder='Search permissions'
              aria-label='Search permissions'
            />
            {query && (
              <InputGroupAddon align='inline-end'>
                <InputGroupButton size='icon-xs' aria-label='Clear search' onClick={() => setQuery('')}>
                  <IconPlaceholder
                    lucide='XIcon'
                    tabler='IconX'
                    hugeicons='Cancel01Icon'
                    phosphor='XIcon'
                    remixicon='RiCloseLine'
                    className='size-3.5'
                  />
                </InputGroupButton>
              </InputGroupAddon>
            )}
          </InputGroup>

          <div role='group' aria-label='Filter by role' className='flex flex-wrap gap-1.5'>
            {ROLE_FILTERS.map(role => {
              const isActive = role === roleFilter

              return (
                <button
                  key={role}
                  type='button'
                  aria-pressed={isActive}
                  onClick={() => setRoleFilter(role)}
                  className={cn(
                    'focus-visible:ring-ring/50 focus-visible:ring-offset-background inline-flex h-8 shrink-0 items-center justify-center rounded-full border px-3 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
                    isActive
                      ? 'bg-foreground text-background hover:bg-foreground/90 hover:text-background dark:bg-foreground dark:text-background dark:hover:bg-foreground/90 border-transparent'
                      : 'border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground dark:border-border dark:bg-muted/40 dark:text-muted-foreground dark:hover:bg-muted dark:hover:text-foreground'
                  )}
                >
                  {role}
                </button>
              )
            })}
          </div>
        </div>

        <Separator />

        <div className='min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5'>
          {visibleGroups.length === 0 ? (
            <div className='text-muted-foreground space-y-2 py-10 text-center text-sm'>
              <p>No permissions found.</p>
              {hasFilters && (
                <Button
                  type='button'
                  variant='link'
                  onClick={clearFilters}
                  className='text-foreground h-auto p-0 font-medium underline'
                >
                  Clear filters
                </Button>
              )}
            </div>
          ) : (
            visibleGroups.map(group => {
              const isCollapsed = collapsedGroups.includes(group.title)

              return (
                <section key={group.title} className='space-y-2'>
                  <Button
                    type='button'
                    variant='ghost'
                    size='sm'
                    aria-expanded={!isCollapsed}
                    onClick={() => toggleGroup(group.title)}
                    className='text-foreground hover:text-foreground aria-expanded:text-foreground h-8 w-full justify-between rounded-md border-0 px-0! text-sm font-semibold hover:bg-transparent aria-expanded:bg-transparent aria-expanded:hover:bg-transparent dark:hover:bg-transparent'
                  >
                    <span className='flex items-center gap-2'>
                      {group.title}
                      <span className='bg-muted text-muted-foreground inline-flex h-5 min-w-5 items-center justify-center rounded-md px-1.5 text-[11px] font-medium tabular-nums'>
                        {group.permissions.length}
                      </span>
                    </span>
                    <IconPlaceholder
                      lucide='ChevronDownIcon'
                      tabler='IconChevronDown'
                      hugeicons='ArrowDown01Icon'
                      phosphor='CaretDownIcon'
                      remixicon='RiArrowDownSLine'
                      className={cn('text-muted-foreground size-4 transition-transform', isCollapsed && '-rotate-90')}
                    />
                  </Button>

                  {!isCollapsed && (
                    <Card className='gap-0 overflow-hidden border bg-transparent py-0 shadow-none ring-0'>
                      <CardContent className='gap-0 divide-y p-0'>
                        {group.permissions.map(permission => {
                          const isExpanded = expandedPermission === permission.label

                          return (
                            <div key={permission.label} className={cn(isExpanded && 'bg-muted/30')}>
                              <Button
                                type='button'
                                variant='ghost'
                                aria-expanded={isExpanded}
                                onClick={() => setExpandedPermission(isExpanded ? null : permission.label)}
                                className='hover:bg-muted/40 aria-expanded:hover:bg-muted/40 h-auto w-full justify-between gap-4 rounded-none px-3.5 py-3 text-start text-sm font-normal whitespace-normal aria-expanded:bg-transparent'
                              >
                                <span>{permission.label}</span>
                                <KbdGroup className='gap-1'>
                                  {permission.roles.map(role => (
                                    <Kbd key={role} className='px-1.5'>
                                      {role}
                                    </Kbd>
                                  ))}
                                </KbdGroup>
                              </Button>
                              {isExpanded && (
                                <p className='text-muted-foreground px-3.5 pb-3 text-xs'>{permission.description}</p>
                              )}
                            </div>
                          )
                        })}
                      </CardContent>
                    </Card>
                  )}
                </section>
              )
            })
          )}
        </div>

        <Separator />

        <p className='text-muted-foreground bg-muted/30 px-5 py-3 text-xs' aria-live='polite'>
          Showing {visibleCount} of {TOTAL_PERMISSIONS} permissions
        </p>
      </SheetContent>
    </Sheet>
  )
}

export default RolesPermissionsSheet
