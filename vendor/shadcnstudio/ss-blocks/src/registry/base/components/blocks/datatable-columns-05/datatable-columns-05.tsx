'use client'

import { useMemo, useState } from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

type Permission = string
type AccessTab = 'general' | 'tags' | 'permissions'
type Member = {
  id: string
  name: string
  role: string
  activity: string
  avatar: number
  online?: boolean
  permissions: Record<Permission, boolean>
}

const AVATAR_BASE_URL = 'https://cdn.shadcnstudio.com/ss-assets/avatar'
const avatarUrl = (id: number) => `${AVATAR_BASE_URL}/avatar-${id}.png?width=64&format=auto`

const TABS: { id: AccessTab; label: string }[] = [
  { id: 'general', label: 'General' },
  { id: 'tags', label: 'Tags' },
  { id: 'permissions', label: 'Permissions' }
]

const ROLE_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'All roles' },
  { value: 'owner', label: 'Workspace owner' },
  { value: 'lead', label: 'Team leads' },
  { value: 'admin', label: 'Platform admin' }
]

const MEMBERS: Member[] = [
  {
    id: 'leila-cole',
    name: 'Leila Cole',
    role: 'Workspace owner',
    activity: 'Online',
    avatar: 84,
    online: true,
    permissions: { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: true }
  },
  {
    id: 'aiden-brooks',
    name: 'Aiden Brooks',
    role: 'Platform admin',
    activity: 'Last active 3m ago',
    avatar: 85,
    permissions: { taxonomy: false, blockLabels: true, seoTags: false, collections: false, reviewRules: false }
  },
  {
    id: 'jonah-voss',
    name: 'Jonah Voss',
    role: 'Integrations lead',
    activity: 'Online',
    avatar: 74,
    online: true,
    permissions: { taxonomy: false, blockLabels: false, seoTags: false, collections: false, reviewRules: false }
  },
  {
    id: 'kira-santos',
    name: 'Kira Santos',
    role: 'Growth ops lead',
    activity: 'Online',
    avatar: 75,
    online: true,
    permissions: { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: true }
  },
  {
    id: 'kris-owens',
    name: 'Kris Owens',
    role: 'Support lead',
    activity: 'Last active 2d ago',
    avatar: 76,
    permissions: { taxonomy: false, blockLabels: true, seoTags: false, collections: false, reviewRules: true }
  },
  {
    id: 'marco-diaz',
    name: 'Marco Diaz',
    role: 'Design lead',
    activity: 'Online',
    avatar: 86,
    online: true,
    permissions: { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: false }
  },
  {
    id: 'priya-shah',
    name: 'Priya Shah',
    role: 'Platform admin',
    activity: 'Last active 5h ago',
    avatar: 87,
    permissions: { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: true }
  },
  {
    id: 'tom-walsh',
    name: 'Tom Walsh',
    role: 'Sales lead',
    activity: 'Online',
    avatar: 88,
    online: true,
    permissions: { taxonomy: false, blockLabels: true, seoTags: false, collections: true, reviewRules: false }
  },
  {
    id: 'nadia-khan',
    name: 'Nadia Khan',
    role: 'Support specialist',
    activity: 'Last active 1d ago',
    avatar: 77,
    permissions: { taxonomy: false, blockLabels: false, seoTags: false, collections: true, reviewRules: false }
  },
  {
    id: 'victor-silva',
    name: 'Victor Silva',
    role: 'Engineering lead',
    activity: 'Online',
    avatar: 78,
    online: true,
    permissions: { taxonomy: true, blockLabels: true, seoTags: false, collections: true, reviewRules: true }
  },
  {
    id: 'grace-kim',
    name: 'Grace Kim',
    role: 'Finance analyst',
    activity: 'Last active 4h ago',
    avatar: 79,
    permissions: { taxonomy: false, blockLabels: false, seoTags: false, collections: false, reviewRules: false }
  },
  {
    id: 'liam-oconnor',
    name: 'Liam O’Connor',
    role: 'Platform admin',
    activity: 'Last active 2d ago',
    avatar: 80,
    permissions: { taxonomy: true, blockLabels: false, seoTags: true, collections: false, reviewRules: true }
  },
  {
    id: 'sofia-martins',
    name: 'Sofia Martins',
    role: 'People ops lead',
    activity: 'Online',
    avatar: 81,
    online: true,
    permissions: { taxonomy: false, blockLabels: true, seoTags: false, collections: true, reviewRules: false }
  },
  {
    id: 'derek-foster',
    name: 'Derek Foster',
    role: 'Workspace owner',
    activity: 'Last active 6h ago',
    avatar: 82,
    permissions: { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: true }
  },
  {
    id: 'maya-chen',
    name: 'Maya Chen',
    role: 'Security lead',
    activity: 'Last active 30m ago',
    avatar: 83,
    permissions: { taxonomy: true, blockLabels: false, seoTags: false, collections: true, reviewRules: true }
  }
]

const TAB_CONFIG: Record<
  AccessTab,
  { columns: { id: Permission; label: string }[]; access: Record<string, Record<string, boolean>> }
> = {
  general: {
    columns: [
      { id: 'workspace', label: 'Workspace' },
      { id: 'members', label: 'Members' },
      { id: 'projects', label: 'Projects' },
      { id: 'billing', label: 'Billing' },
      { id: 'security', label: 'Security' }
    ],
    access: {
      'leila-cole': { workspace: true, members: true, projects: true, billing: true, security: true },
      'aiden-brooks': { workspace: true, members: true, projects: true, billing: false, security: true },
      'jonah-voss': { workspace: false, members: false, projects: true, billing: false, security: false },
      'kira-santos': { workspace: true, members: true, projects: true, billing: false, security: false },
      'kris-owens': { workspace: false, members: false, projects: true, billing: false, security: false },
      'marco-diaz': { workspace: true, members: true, projects: true, billing: false, security: false },
      'priya-shah': { workspace: true, members: true, projects: true, billing: true, security: true },
      'tom-walsh': { workspace: true, members: false, projects: true, billing: false, security: false },
      'nadia-khan': { workspace: false, members: false, projects: true, billing: false, security: false },
      'victor-silva': { workspace: true, members: true, projects: true, billing: false, security: true },
      'grace-kim': { workspace: false, members: false, projects: false, billing: true, security: false },
      'liam-oconnor': { workspace: true, members: true, projects: false, billing: true, security: true },
      'sofia-martins': { workspace: true, members: true, projects: false, billing: false, security: false },
      'derek-foster': { workspace: true, members: true, projects: true, billing: true, security: true },
      'maya-chen': { workspace: true, members: false, projects: true, billing: false, security: true }
    }
  },
  tags: {
    columns: [
      { id: 'taxonomy', label: 'Taxonomy' },
      { id: 'blockLabels', label: 'Block labels' },
      { id: 'seoTags', label: 'SEO tags' },
      { id: 'collections', label: 'Collections' },
      { id: 'reviewRules', label: 'Review rules' }
    ],
    access: {
      'leila-cole': { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: true },
      'aiden-brooks': { taxonomy: true, blockLabels: true, seoTags: false, collections: true, reviewRules: false },
      'jonah-voss': { taxonomy: false, blockLabels: true, seoTags: false, collections: true, reviewRules: true },
      'kira-santos': { taxonomy: false, blockLabels: true, seoTags: true, collections: false, reviewRules: false },
      'kris-owens': { taxonomy: false, blockLabels: false, seoTags: false, collections: false, reviewRules: false },
      'marco-diaz': { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: false },
      'priya-shah': { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: true },
      'tom-walsh': { taxonomy: false, blockLabels: true, seoTags: false, collections: true, reviewRules: false },
      'nadia-khan': { taxonomy: false, blockLabels: false, seoTags: false, collections: true, reviewRules: false },
      'victor-silva': { taxonomy: true, blockLabels: true, seoTags: false, collections: true, reviewRules: true },
      'grace-kim': { taxonomy: false, blockLabels: false, seoTags: false, collections: false, reviewRules: false },
      'liam-oconnor': { taxonomy: true, blockLabels: false, seoTags: true, collections: false, reviewRules: true },
      'sofia-martins': { taxonomy: false, blockLabels: true, seoTags: false, collections: true, reviewRules: false },
      'derek-foster': { taxonomy: true, blockLabels: true, seoTags: true, collections: true, reviewRules: true },
      'maya-chen': { taxonomy: true, blockLabels: false, seoTags: false, collections: true, reviewRules: true }
    }
  },
  permissions: {
    columns: [
      { id: 'view', label: 'View content' },
      { id: 'edit', label: 'Edit content' },
      { id: 'publish', label: 'Publish' },
      { id: 'manage', label: 'Manage team' },
      { id: 'export', label: 'Export data' }
    ],
    access: {
      'leila-cole': { view: true, edit: true, publish: true, manage: true, export: true },
      'aiden-brooks': { view: true, edit: true, publish: true, manage: true, export: false },
      'jonah-voss': { view: true, edit: true, publish: false, manage: false, export: true },
      'kira-santos': { view: true, edit: true, publish: true, manage: false, export: false },
      'kris-owens': { view: true, edit: false, publish: false, manage: false, export: false },
      'marco-diaz': { view: true, edit: true, publish: true, manage: false, export: false },
      'priya-shah': { view: true, edit: true, publish: true, manage: true, export: true },
      'tom-walsh': { view: true, edit: true, publish: false, manage: false, export: true },
      'nadia-khan': { view: true, edit: false, publish: false, manage: false, export: false },
      'victor-silva': { view: true, edit: true, publish: true, manage: true, export: false },
      'grace-kim': { view: true, edit: false, publish: false, manage: false, export: true },
      'liam-oconnor': { view: true, edit: true, publish: false, manage: true, export: true },
      'sofia-martins': { view: true, edit: true, publish: false, manage: false, export: false },
      'derek-foster': { view: true, edit: true, publish: true, manage: true, export: true },
      'maya-chen': { view: true, edit: true, publish: false, manage: false, export: true }
    }
  }
}

const greenSwitchClass =
  'focus-visible:border-ring-green-600 dark:focus-visible:border-ring-green-400 focus-visible:ring-green-600/20 data-checked:bg-green-600 dark:focus-visible:ring-green-400/40 dark:data-checked:bg-green-400'

const initials = (name: string) =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')

export default function DatatableColumns05() {
  const [activeTab, setActiveTab] = useState<AccessTab>('tags')
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('all')
  const [pageSize, setPageSize] = useState('5')
  const [pageIndex, setPageIndex] = useState(0)
  const [permissions, setPermissions] = useState<Record<string, Record<Permission, boolean>>>({})
  const activeTabConfig = TAB_CONFIG[activeTab]
  const members = MEMBERS

  const filteredMembers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase()

    return members.filter(
      member =>
        (!normalizedQuery || `${member.name} ${member.role}`.toLowerCase().includes(normalizedQuery)) &&
        (role === 'all' || member.role.toLowerCase().includes(role))
    )
  }, [members, query, role])

  const rowsPerPage = Number(pageSize)
  const pageCount = Math.max(1, Math.ceil(filteredMembers.length / rowsPerPage))
  const safePageIndex = Math.min(pageIndex, pageCount - 1)
  const visibleMembers = filteredMembers.slice(safePageIndex * rowsPerPage, safePageIndex * rowsPerPage + rowsPerPage)
  const rangeStart = filteredMembers.length ? safePageIndex * rowsPerPage + 1 : 0
  const rangeEnd = Math.min((safePageIndex + 1) * rowsPerPage, filteredMembers.length)

  const togglePermission = (memberId: string, permission: Permission, checked: boolean) =>
    setPermissions(current => ({ ...current, [memberId]: { ...current[memberId], [permission]: checked } }))

  return (
    <div className='bg-sidebar w-full rounded-lg'>
      <div className='flex flex-wrap items-start justify-between gap-4 px-4 py-4'>
        <div>
          <h1 className='text-sm font-semibold'>Workspace Access Review</h1>
          <p className='text-muted-foreground text-xs'>
            15 members <span className='px-1'>•</span> 7 online <span className='px-1'>•</span> 6 with review access
          </p>
        </div>
        <Button variant='outline' size='sm'>
          <IconPlaceholder
            lucide='DownloadIcon'
            tabler='IconDownload'
            hugeicons='Download01Icon'
            phosphor='DownloadSimpleIcon'
            remixicon='RiDownload2Line'
            className='size-4'
          />
          Export review
        </Button>
      </div>
      <div className='bg-background mx-1 mb-1 overflow-hidden rounded-md border'>
        <Tabs
          value={activeTab}
          onValueChange={value => {
            setActiveTab(value as AccessTab)
            setPageIndex(0)
          }}
        >
          <TabsList className='m-3'>
            {TABS.map(tab => (
              <TabsTrigger key={tab.id} value={tab.id}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className='flex flex-col gap-2 border-y p-3 sm:flex-row sm:items-center sm:justify-between'>
          <InputGroup className='sm:w-60'>
            <InputGroupAddon align='inline-start'>
              <IconPlaceholder
                lucide='SearchIcon'
                tabler='IconSearch'
                hugeicons='Search01Icon'
                phosphor='MagnifyingGlassIcon'
                remixicon='RiSearchLine'
                className='text-muted-foreground size-4'
              />
            </InputGroupAddon>
            <InputGroupInput
              value={query}
              onChange={event => {
                setQuery(event.target.value)
                setPageIndex(0)
              }}
              placeholder='Search members'
            />
          </InputGroup>
          <Select
            value={role}
            onValueChange={value => {
              if (!value) return
              setRole(value)
              setPageIndex(0)
            }}
          >
            <SelectTrigger className='w-full sm:w-42'>
              <SelectValue>{ROLE_OPTIONS.find(option => option.value === role)?.label}</SelectValue>
            </SelectTrigger>
            <SelectContent alignItemWithTrigger={false}>
              {ROLE_OPTIONS.map(option => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className='overflow-x-auto'>
          <Table className='min-w-235'>
            <TableHeader>
              <TableRow className='hover:bg-transparent'>
                <TableHead className='h-8 min-w-70 border-r'>
                  <span className='inline-flex items-center gap-1'>
                    Member{' '}
                    <IconPlaceholder
                      lucide='ArrowUpIcon'
                      tabler='IconArrowUp'
                      hugeicons='ArrowUp01Icon'
                      phosphor='ArrowUpIcon'
                      remixicon='RiArrowUpLine'
                      className='size-3'
                    />
                  </span>
                </TableHead>
                {activeTabConfig.columns.map(column => (
                  <TableHead key={column.id} className='h-8 min-w-34 border-r text-center text-xs font-medium'>
                    <span className='inline-flex items-center gap-1'>
                      {column.label}
                      <IconPlaceholder
                        lucide='ChevronsUpDownIcon'
                        tabler='IconSelector'
                        hugeicons='ArrowUpDownIcon'
                        phosphor='ArrowsDownUpIcon'
                        remixicon='RiExpandUpDownLine'
                        className='size-3'
                      />
                    </span>
                  </TableHead>
                ))}
                <TableHead className='h-8 w-11' />
              </TableRow>
            </TableHeader>
            <TableBody>
              {visibleMembers.length ? (
                visibleMembers.map(member => (
                  <TableRow key={member.id} className='hover:bg-muted/30'>
                    <TableCell className='h-12 border-r py-1.5'>
                      <div className='flex items-center gap-2'>
                        <div className='relative'>
                          <Avatar className='size-8'>
                            <AvatarImage src={avatarUrl(member.avatar)} alt={member.name} loading='lazy' />
                            <AvatarFallback className='text-sm'>{initials(member.name)}</AvatarFallback>
                          </Avatar>
                          {member.online && (
                            <span className='ring-background absolute right-0 bottom-0 size-2 rounded-full bg-green-600 ring-2 dark:bg-green-400' />
                          )}
                        </div>
                        <div>
                          <p className='text-sm font-medium'>{member.name}</p>
                          <p className='text-muted-foreground text-xs'>
                            {member.role} <span className='px-0.5'>•</span> {member.activity}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    {activeTabConfig.columns.map(column => (
                      <TableCell key={column.id} className='border-r text-center'>
                        <Switch
                          checked={permissions[member.id]?.[column.id] ?? activeTabConfig.access[member.id][column.id]}
                          onCheckedChange={checked => togglePermission(member.id, column.id, checked)}
                          className={greenSwitchClass}
                          aria-label={`Toggle ${column.label} for ${member.name}`}
                        />
                      </TableCell>
                    ))}
                    <TableCell>
                      <Button variant='ghost' size='icon-sm' aria-label={`Manage ${member.name}`}>
                        <IconPlaceholder
                          lucide='EllipsisVerticalIcon'
                          tabler='IconDotsVertical'
                          hugeicons='MoreVerticalIcon'
                          phosphor='DotsThreeVerticalIcon'
                          remixicon='RiMore2Line'
                          className='size-4'
                        />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={7} className='text-muted-foreground h-28 text-center text-sm'>
                    No members match your filters.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
        <div className='text-muted-foreground flex flex-wrap justify-center gap-3 border-t px-3 py-1.5 text-sm sm:items-center sm:justify-between'>
          <div className='flex items-center gap-2'>
            Rows per page{' '}
            <Select
              value={pageSize}
              onValueChange={value => {
                if (!value) return
                setPageSize(value)
                setPageIndex(0)
              }}
            >
              <SelectTrigger className='h-7 w-16'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className='min-w-16'>
                <SelectItem value='5'>5</SelectItem>
                <SelectItem value='10'>10</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className='flex items-center gap-2'>
            <span>
              {rangeStart} - {rangeEnd} of {filteredMembers.length}
            </span>
            <Button
              variant='ghost'
              size='icon-sm'
              disabled={safePageIndex === 0}
              onClick={() => setPageIndex(current => Math.max(0, current - 1))}
              aria-label='Previous page'
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-4'
              />
            </Button>
            {Array.from({ length: pageCount }, (_, index) => index).map(index => (
              <Button
                key={index}
                variant={index === safePageIndex ? 'secondary' : 'ghost'}
                size='icon-sm'
                className='size-7'
                onClick={() => setPageIndex(index)}
                aria-current={index === safePageIndex ? 'page' : undefined}
              >
                {index + 1}
              </Button>
            ))}
            <Button
              variant='ghost'
              size='icon-sm'
              disabled={safePageIndex >= pageCount - 1}
              onClick={() => setPageIndex(current => Math.min(pageCount - 1, current + 1))}
              aria-label='Next page'
            >
              <IconPlaceholder
                lucide='ChevronRightIcon'
                tabler='IconChevronRight'
                hugeicons='ArrowRight01Icon'
                phosphor='CaretRightIcon'
                remixicon='RiArrowRightSLine'
                className='size-4'
              />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
