'use client'

// React Imports
import { useState } from 'react'

// Component Imports
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import {
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator
} from '@/components/ui/sidebar'
import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

// Type Imports
import type {
  AppUser,
  NavAction,
  ProfileMenuItem,
  SidebarChat,
  SidebarProject
} from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'

// Util Imports
import { getInitialsFromName } from '@/components/shadcn-studio/blocks/ai-agent-application-01/ai-agent-application-01'
import { cn } from '@/lib/utils'

const projectsPreviewLimit = 2

const chatRowActions = [
  {
    id: 'pin',
    label: 'Pin chat',
    icon: (
      <IconPlaceholder
        lucide='PinIcon'
        tabler='IconPin'
        hugeicons='PinIcon'
        phosphor='PushPinIcon'
        remixicon='RiPushpinLine'
        className='size-4'
      />
    )
  },
  {
    id: 'rename',
    label: 'Rename',
    icon: (
      <IconPlaceholder
        lucide='PencilIcon'
        tabler='IconPencil'
        hugeicons='Edit03Icon'
        phosphor='PencilIcon'
        remixicon='RiPencilLine'
        className='size-4'
      />
    )
  },
  {
    id: 'archive',
    label: 'Archive',
    icon: (
      <IconPlaceholder
        lucide='ArchiveIcon'
        tabler='IconArchive'
        hugeicons='Archive04Icon'
        phosphor='ArchiveIcon'
        remixicon='RiArchiveLine'
        className='size-4'
      />
    )
  },
  {
    id: 'delete',
    label: 'Delete',
    variant: 'destructive' as const,
    icon: (
      <IconPlaceholder
        lucide='Trash2Icon'
        tabler='IconTrash'
        hugeicons='Delete02Icon'
        phosphor='TrashIcon'
        remixicon='RiDeleteBinLine'
        className='size-4'
      />
    )
  }
]

export type AgentSidebarProps = {
  currentUser: AppUser
  navItems: NavAction[]
  chats: SidebarChat[]
  projects: SidebarProject[]
  activeChatId: string | null
  view: 'home' | 'chat' | 'temporary'
  profileMenuItems: ProfileMenuItem[]
  onNewChat: () => void
  onGoTemporary: () => void
  onSelectChat: (id: string) => void
}

type ChatRowProps = {
  chat: SidebarChat
  isActive: boolean
  compact?: boolean
  onSelect: (id: string) => void
}

const ChatRow = (props: ChatRowProps) => {
  const { chat, isActive, compact, onSelect } = props

  return (
    <SidebarMenuItem className='group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center'>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={chat.title}
        onClick={() => onSelect(chat.id)}
        className={cn(
          chat.isPinned ? 'pr-13' : 'pr-8',
          compact && 'h-7 text-xs',
          'group-data-[collapsible=icon]:pr-0!'
        )}
      >
        {!compact && (
          <IconPlaceholder
            lucide='MessageSquareIcon'
            tabler='IconMessage'
            hugeicons='Comment02Icon'
            phosphor='ChatIcon'
            remixicon='RiChat4Line'
          />
        )}
        <span className='truncate'>{chat.title}</span>
      </SidebarMenuButton>

      {chat.isPinned && (
        <SidebarMenuBadge className='right-7'>
          <IconPlaceholder
            lucide='PinIcon'
            tabler='IconPin'
            hugeicons='PinIcon'
            phosphor='PushPinIcon'
            remixicon='RiPushpinFill'
            className='text-muted-foreground size-3 fill-current opacity-70'
          />
        </SidebarMenuBadge>
      )}

      <DropdownMenu>
        <SidebarMenuAction asChild showOnHover>
          <DropdownMenuTrigger aria-label={`More options for ${chat.title}`}>
            <IconPlaceholder
              lucide='EllipsisIcon'
              tabler='IconDots'
              hugeicons='MoreHorizontalIcon'
              phosphor='DotsThreeIcon'
              remixicon='RiMoreLine'
            />
          </DropdownMenuTrigger>
        </SidebarMenuAction>
        <DropdownMenuContent align='end' className='w-40'>
          {chatRowActions.map((action, index) => (
            <DropdownMenuItem key={`${action.id}-${index}`} variant={action.variant} className='gap-2'>
              {action.icon}
              {action.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

const AgentSidebar = (props: AgentSidebarProps) => {
  const {
    currentUser,
    navItems,
    chats,
    projects,
    activeChatId,
    view,
    profileMenuItems,
    onNewChat,
    onGoTemporary,
    onSelectChat
  } = props

  // States
  const [expandedProjectIds, setExpandedProjectIds] = useState<string[]>([])
  const [showAllProjects, setShowAllProjects] = useState(false)

  // Vars
  const pinnedChats = chats.filter(chat => !chat.projectId && chat.isPinned)
  const yourChats = chats.filter(chat => !chat.projectId && !chat.isPinned)
  const visibleProjects = showAllProjects ? projects : projects.slice(0, projectsPreviewLimit)
  const hasHiddenProjects = projects.length > projectsPreviewLimit

  const handleNavClick = (item: NavAction) => {
    if (item.action === 'new-chat') {
      onNewChat()
    } else if (item.action === 'temporary-chat') {
      onGoTemporary()
    }
  }

  const isNavItemActive = (item: NavAction) => {
    if (item.action === 'new-chat') {
      return view === 'home'
    }

    if (item.action === 'temporary-chat') {
      return view === 'temporary'
    }

    return false
  }

  const toggleProjectExpand = (id: string) => {
    setExpandedProjectIds(current => (current.includes(id) ? current.filter(pid => pid !== id) : [...current, id]))
  }

  return (
    <>
      <SidebarHeader className='group-data-[collapsible=icon]:items-center group-data-[collapsible=icon]:p-2'>
        <button
          type='button'
          onClick={onNewChat}
          className='flex items-center gap-2 rounded-md p-2 group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0'
        >
          <span className='from-primary to-primary/60 text-primary-foreground flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-135'>
            <IconPlaceholder
              lucide='SparklesIcon'
              tabler='IconSparkles'
              hugeicons='SparklesIcon'
              phosphor='SparkleIcon'
              remixicon='RiSparkling2Line'
              className='size-4'
            />
          </span>
          <span className='text-foreground text-lg font-semibold tracking-tight group-data-[collapsible=icon]:hidden'>
            AI Agent
          </span>
        </button>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup className='group-data-[collapsible=icon]:items-center'>
          <SidebarGroupContent>
            <SidebarMenu className='group-data-[collapsible=icon]:items-center'>
              {navItems.map(item => (
                <SidebarMenuItem
                  key={item.id}
                  className='group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center'
                >
                  <SidebarMenuButton
                    isActive={isNavItemActive(item)}
                    tooltip={item.label}
                    onClick={() => handleNavClick(item)}
                  >
                    {item.icon}
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarSeparator className='mx-auto my-1 w-8 group-data-[collapsible=icon]:w-8' />

        <SidebarGroup className='group-data-[collapsible=icon]:items-center'>
          <SidebarGroupLabel>Projects</SidebarGroupLabel>
          <SidebarGroupContent>
            <Button
              variant='ghost'
              size='lg'
              className='text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground w-full justify-start gap-2 px-2! font-normal group-data-[collapsible=icon]:hidden'
            >
              <IconPlaceholder
                lucide='FolderPlusIcon'
                tabler='IconFolderPlus'
                hugeicons='FolderAddIcon'
                phosphor='FolderPlusIcon'
                remixicon='RiFolderAddLine'
                className='size-4'
              />
              New project
            </Button>

            <SidebarMenu className='group-data-[collapsible=icon]:items-center'>
              {visibleProjects.map(project => {
                const isExpanded = expandedProjectIds.includes(project.id)
                const projectChats = chats.filter(chat => chat.projectId === project.id)

                return (
                  <SidebarMenuItem
                    key={project.id}
                    className='group-data-[collapsible=icon]:flex group-data-[collapsible=icon]:justify-center'
                  >
                    <SidebarMenuButton
                      isActive={isExpanded}
                      tooltip={project.title}
                      onClick={() => toggleProjectExpand(project.id)}
                      aria-expanded={isExpanded}
                      className='pr-14 group-data-[collapsible=icon]:pr-0!'
                    >
                      <span className='relative size-4 shrink-0'>
                        <IconPlaceholder
                          lucide='FolderIcon'
                          tabler='IconFolder'
                          hugeicons='Folder01Icon'
                          phosphor='FolderIcon'
                          remixicon='RiFolderLine'
                          className={cn(
                            'absolute inset-0 size-4 stroke-2 transition-all duration-200 ease-out',
                            isExpanded ? 'scale-75 rotate-12 opacity-0' : 'scale-100 rotate-0 opacity-100'
                          )}
                        />
                        <IconPlaceholder
                          lucide='FolderOpenIcon'
                          tabler='IconFolderOpen'
                          hugeicons='Folder02Icon'
                          phosphor='FolderOpenIcon'
                          remixicon='RiFolderOpenLine'
                          className={cn(
                            'absolute inset-0 size-4 stroke-2 transition-all duration-200 ease-out',
                            isExpanded ? 'scale-100 rotate-0 opacity-100' : 'scale-75 -rotate-12 opacity-0'
                          )}
                        />
                      </span>
                      <span className='truncate'>{project.title}</span>
                    </SidebarMenuButton>

                    <SidebarMenuAction asChild showOnHover className='right-7'>
                      <button type='button' aria-label={`Edit ${project.title}`}>
                        <IconPlaceholder
                          lucide='PencilIcon'
                          tabler='IconPencil'
                          hugeicons='Edit03Icon'
                          phosphor='PencilIcon'
                          remixicon='RiPencilLine'
                        />
                      </button>
                    </SidebarMenuAction>

                    <DropdownMenu>
                      <SidebarMenuAction asChild showOnHover>
                        <DropdownMenuTrigger aria-label={`More options for ${project.title}`}>
                          <IconPlaceholder
                            lucide='EllipsisIcon'
                            tabler='IconDots'
                            hugeicons='MoreHorizontalIcon'
                            phosphor='DotsThreeIcon'
                            remixicon='RiMoreLine'
                          />
                        </DropdownMenuTrigger>
                      </SidebarMenuAction>
                      <DropdownMenuContent align='end' className='w-44'>
                        <DropdownMenuItem className='gap-2'>
                          <IconPlaceholder
                            lucide='PlusIcon'
                            tabler='IconPlus'
                            hugeicons='PlusSignIcon'
                            phosphor='PlusIcon'
                            remixicon='RiAddLine'
                            className='size-4'
                          />
                          New chat
                        </DropdownMenuItem>
                        <DropdownMenuItem className='gap-2'>
                          <IconPlaceholder
                            lucide='PencilIcon'
                            tabler='IconPencil'
                            hugeicons='Edit03Icon'
                            phosphor='PencilIcon'
                            remixicon='RiPencilLine'
                            className='size-4'
                          />
                          Rename
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant='destructive' className='gap-2'>
                          <IconPlaceholder
                            lucide='Trash2Icon'
                            tabler='IconTrash'
                            hugeicons='Delete02Icon'
                            phosphor='TrashIcon'
                            remixicon='RiDeleteBinLine'
                            className='size-4'
                          />
                          Delete project
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>

                    {isExpanded && projectChats.length === 0 && (
                      <p className='text-muted-foreground py-2 pl-8 text-xs'>Start a chat</p>
                    )}

                    {isExpanded && projectChats.length > 0 && (
                      <SidebarMenu className='mt-1 gap-1 pl-6 group-data-[collapsible=icon]:hidden'>
                        {projectChats.map(chat => (
                          <ChatRow
                            key={chat.id}
                            chat={chat}
                            compact
                            isActive={view === 'chat' && activeChatId === chat.id}
                            onSelect={onSelectChat}
                          />
                        ))}
                      </SidebarMenu>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>

            {hasHiddenProjects && (
              <Button
                variant='link'
                onClick={() => setShowAllProjects(current => !current)}
                className='text-sidebar-foreground/70 hover:text-foreground justify-start p-2 text-xs font-medium group-data-[collapsible=icon]:hidden hover:no-underline'
              >
                {showAllProjects ? 'Show less' : 'Show more'}
              </Button>
            )}
          </SidebarGroupContent>
        </SidebarGroup>

        {pinnedChats.length > 0 && (
          <>
            <SidebarSeparator className='mx-auto my-1 w-8 group-data-[collapsible=icon]:w-8' />
            <SidebarGroup className='group-data-[collapsible=icon]:items-center'>
              <SidebarGroupLabel>Pinned chats</SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu className='group-data-[collapsible=icon]:items-center'>
                  {pinnedChats.map(chat => (
                    <ChatRow
                      key={chat.id}
                      chat={chat}
                      isActive={view === 'chat' && activeChatId === chat.id}
                      onSelect={onSelectChat}
                    />
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
            <SidebarSeparator className='mx-auto my-1 w-8 group-data-[collapsible=icon]:w-8' />
          </>
        )}

        {yourChats.length > 0 && (
          <SidebarGroup className='group-data-[collapsible=icon]:items-center'>
            <SidebarGroupLabel>Your chats</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu className='group-data-[collapsible=icon]:items-center'>
                {yourChats.map(chat => (
                  <ChatRow
                    key={chat.id}
                    chat={chat}
                    isActive={view === 'chat' && activeChatId === chat.id}
                    onSelect={onSelectChat}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className='p-2 group-data-[collapsible=icon]:items-center'>
        <DropdownMenu>
          <DropdownMenuTrigger className='bg-background hover:bg-sidebar-accent/40 flex w-full min-w-0 items-center gap-2 rounded-lg border p-2 text-left transition-colors group-data-[collapsible=icon]:size-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:border-0 group-data-[collapsible=icon]:bg-transparent group-data-[collapsible=icon]:p-0'>
            <Avatar className='size-10 shrink-0 rounded-sm group-data-[collapsible=icon]:size-8'>
              <AvatarImage src={currentUser.avatar} alt={currentUser.name} className='rounded-sm' />
              <AvatarFallback className='rounded-sm text-xs'>{getInitialsFromName(currentUser.name)}</AvatarFallback>
            </Avatar>
            <span className='min-w-0 flex-1 group-data-[collapsible=icon]:hidden'>
              <span className='text-sidebar-foreground block truncate text-sm font-medium'>{currentUser.name}</span>
              <span className='text-muted-foreground block truncate text-xs'>{currentUser.plan}</span>
            </span>
            <IconPlaceholder
              lucide='ChevronDownIcon'
              tabler='IconChevronDown'
              hugeicons='ArrowDown01Icon'
              phosphor='CaretDownIcon'
              remixicon='RiArrowDownSLine'
              className='size-4 shrink-0 group-data-[collapsible=icon]:hidden'
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent side='top' align='start' className='w-64'>
            {profileMenuItems.map((item, index) => (
              <DropdownMenuItem key={`${item.id}-${index}`} variant={item.variant} className='gap-2.5'>
                {item.icon}
                {item.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </>
  )
}

export default AgentSidebar
