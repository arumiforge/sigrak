'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ChatBubble, type ChatBubblePage } from '@/components/ui/chat-bubble'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/ui/input-group'
import { ScrollArea } from '@/components/ui/scroll-area'

import { cn } from '@/lib/utils'

export type ChatBubble05Message = {
  id: string
  sender: 'assistant' | 'user'
  text: string
  status?: 'Sent' | 'Read' | 'Delivered'
}

export type ChatBubble05Link = {
  id: string
  label: string
}

export type ChatBubble05Space = {
  id: string
  label: string
  icon: React.ReactNode
}

export type ChatBubble05Agent = {
  name: string
  avatar: string
  fallback: string
  assistantAvatar: string
  assistantFallback: string
}

export type ChatBubble05Data = {
  brand: {
    name: string
    logoUrl: string
    initials: string
  }
  greeting: {
    headline: string
    subtitle: string
  }
  teamIntro: string
  conversationButton: {
    title: string
    subtitle: string
  }
  searchPlaceholder: string
  supportEmail: string
  links: ChatBubble05Link[]
  spaces: ChatBubble05Space[]
  conversation: {
    agent: ChatBubble05Agent
    messages: ChatBubble05Message[]
    composer: {
      placeholder: string
    }
  }
}

type ChatPageId = 'home' | 'chat' | 'help'

type ChatPages = Array<ChatBubblePage<ChatPageId>>

type ChatProps = {
  data: ChatBubble05Data
}

const messengerTriggerIcon = (
  <IconPlaceholder
    lucide='MessageCircleMoreIcon'
    tabler='IconMessageDots'
    hugeicons='BubbleChatIcon'
    phosphor='ChatCircleDotsIcon'
    remixicon='RiMessage2Line'
    className='size-6'
  />
)

function LinkListSearch({ links, placeholder }: { links: ChatBubble05Link[]; placeholder: string }) {
  const [query, setQuery] = React.useState('')
  const normalizedQuery = query.trim().toLowerCase()

  const filteredLinks = normalizedQuery
    ? links.filter(link => link.label.toLowerCase().includes(normalizedQuery))
    : links

  return (
    <div className='space-y-3'>
      <div className='relative'>
        <IconPlaceholder
          lucide='SearchIcon'
          tabler='IconSearch'
          hugeicons='SearchIcon'
          phosphor='MagnifyingGlassIcon'
          remixicon='RiSearchLine'
          className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2'
        />
        <Input
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder={placeholder}
          className={cn('pl-9', query && 'pr-9')}
        />
        {query && (
          <button
            type='button'
            onClick={() => setQuery('')}
            aria-label='Clear search'
            className='text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2'
          >
            <IconPlaceholder
              lucide='XIcon'
              tabler='IconX'
              hugeicons='Cancel01Icon'
              phosphor='XIcon'
              remixicon='RiCloseLine'
              className='size-4'
            />
          </button>
        )}
      </div>

      <div className='divide-border divide-y overflow-hidden rounded-xl border'>
        {filteredLinks.length === 0 ? (
          <p className='text-muted-foreground px-3 py-4 text-center text-xs'>No results found</p>
        ) : (
          filteredLinks.map(link => (
            <a
              key={link.id}
              href='#'
              onClick={event => event.preventDefault()}
              className='hover:bg-muted/50 flex items-center justify-between gap-2 px-3 py-2.5 text-sm transition-colors'
            >
              <span className='truncate'>{link.label}</span>
              <IconPlaceholder
                lucide='ExternalLinkIcon'
                tabler='IconExternalLink'
                hugeicons='LinkSquare02Icon'
                phosphor='ArrowSquareOutIcon'
                remixicon='RiExternalLinkLine'
                className='text-muted-foreground size-4 shrink-0'
              />
            </a>
          ))
        )}
      </div>
    </div>
  )
}

function BottomNav({
  spaces,
  activeSpaceId,
  onNavigate
}: {
  spaces: ChatBubble05Space[]
  activeSpaceId: string
  onNavigate: (spaceId: string) => void
}) {
  if (spaces.length <= 1) {
    return null
  }

  return (
    <div className='bg-card flex shrink-0 border-t'>
      {spaces.map(space => (
        <button
          key={space.id}
          type='button'
          onClick={() => onNavigate(space.id)}
          className={cn(
            'flex flex-1 flex-col items-center gap-1 py-2 text-[11px] font-medium',
            space.id === activeSpaceId ? 'text-primary' : 'text-muted-foreground'
          )}
        >
          {space.icon}
          {space.label}
        </button>
      ))}
    </div>
  )
}

function ChatHome({ data, goToPage }: { data: ChatBubble05Data; goToPage: (page: ChatPageId) => void }) {
  const { brand, greeting, teamIntro, conversationButton, searchPlaceholder, links, spaces } = data

  const handleNavigate = (spaceId: string) => {
    if (spaceId === 'messages') {
      goToPage('chat')
    } else if (spaceId === 'help') {
      goToPage('help')
    }
  }

  return (
    <Card className='h-full max-h-165 w-80 gap-0 overflow-hidden rounded-none py-0 shadow-sm'>
      <div className='from-primary to-primary/70 text-primary-foreground shrink-0 space-y-3 bg-linear-to-br p-4'>
        <div className='flex items-start justify-between'>
          <div className='flex items-center gap-2'>
            <Avatar className='bg-primary-foreground/15 size-8 shrink-0 overflow-hidden'>
              <AvatarImage src={brand.logoUrl} alt={brand.name} />
              <AvatarFallback className='rounded-lg bg-transparent'>{brand.initials}</AvatarFallback>
            </Avatar>
            <span className='text-sm font-medium'>{brand.name}</span>
          </div>
          <span className='flex size-7 items-center justify-center rounded-full bg-black/15'>
            <IconPlaceholder
              lucide='UserRoundIcon'
              tabler='IconUserCircle'
              hugeicons='UserCircleIcon'
              phosphor='UserCircleIcon'
              remixicon='RiUserLine'
              className='size-4'
            />
          </span>
        </div>
        <div className='space-y-0.5'>
          <p className='text-xl font-semibold'>{greeting.headline}</p>
          <p className='text-sm opacity-90'>{greeting.subtitle}</p>
        </div>
      </div>

      <CardContent className='min-h-0 flex-1 space-y-3 overflow-y-auto p-4'>
        <p className='text-muted-foreground text-xs'>{teamIntro}</p>

        <button
          type='button'
          onClick={() => goToPage('chat')}
          className='bg-muted hover:bg-muted/70 flex w-full items-center justify-between gap-2 rounded-xl border p-3 text-left transition-colors'
        >
          <div>
            <p className='text-sm font-medium'>{conversationButton.title}</p>
            <p className='text-muted-foreground text-xs'>{conversationButton.subtitle}</p>
          </div>
          <IconPlaceholder
            lucide='SendIcon'
            tabler='IconSend'
            hugeicons='SentIcon'
            phosphor='PaperPlaneTiltIcon'
            remixicon='RiSendPlaneLine'
            className='text-primary size-5 shrink-0'
          />
        </button>

        <LinkListSearch links={links} placeholder={searchPlaceholder} />
      </CardContent>

      <div className='shrink-0 border-t p-3'>
        <div className='flex items-center gap-2'>
          <Input
            readOnly
            placeholder='Write a message…'
            onClick={() => goToPage('chat')}
            className='h-9 cursor-pointer'
          />
          <Button size='icon' className='size-9 shrink-0' onClick={() => goToPage('chat')} aria-label='Send'>
            <IconPlaceholder
              lucide='SendIcon'
              tabler='IconSend'
              hugeicons='SentIcon'
              phosphor='PaperPlaneTiltIcon'
              remixicon='RiSendPlaneLine'
              className='size-4'
            />
          </Button>
        </div>
        <p className='text-muted-foreground mt-2 text-center text-[11px]'>
          Powered by{' '}
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png'
            alt='Shadcn/Studio'
            className='inline-block size-3.5 rounded-[3px] dark:hidden'
          />
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png'
            alt='Shadcn/Studio'
            className='hidden size-3.5 rounded-[3px] dark:inline-block'
          />{' '}
          Shadcn/Studio
        </p>
      </div>

      <BottomNav spaces={spaces} activeSpaceId='home' onNavigate={handleNavigate} />
    </Card>
  )
}

function ChatHelp({ data, goToPage }: { data: ChatBubble05Data; goToPage: (page: ChatPageId) => void }) {
  const { links, searchPlaceholder, supportEmail, spaces } = data

  const handleNavigate = (spaceId: string) => {
    if (spaceId === 'messages') {
      goToPage('chat')
    } else if (spaceId === 'home') {
      goToPage('home')
    }
  }

  return (
    <Card className='h-full max-h-165 w-80 gap-0 overflow-hidden rounded-none py-0 shadow-sm'>
      <div className='shrink-0 space-y-1 border-b p-4'>
        <p className='text-lg font-semibold'>How can we help?</p>
        <p className='text-muted-foreground text-sm'>Search our help center or reach out directly.</p>
      </div>

      <CardContent className='min-h-0 flex-1 space-y-4 overflow-y-auto p-4'>
        <LinkListSearch links={links} placeholder={searchPlaceholder} />

        <div className='grid grid-cols-2 gap-2'>
          <button
            type='button'
            onClick={() => goToPage('chat')}
            className='bg-muted hover:bg-muted/70 flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors'
          >
            <IconPlaceholder
              lucide='MessageCircleMoreIcon'
              tabler='IconMessageDots'
              hugeicons='BubbleChatIcon'
              phosphor='ChatCircleDotsIcon'
              remixicon='RiMessage2Line'
              className='text-primary size-5'
            />
            <span className='text-sm font-medium'>Contact us</span>
          </button>
          <a
            href={`mailto:${supportEmail}`}
            className='bg-muted hover:bg-muted/70 flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center transition-colors'
          >
            <IconPlaceholder
              lucide='MailIcon'
              tabler='IconMail'
              hugeicons='MailIcon'
              phosphor='EnvelopeIcon'
              remixicon='RiMailLine'
              className='text-primary size-5'
            />
            <span className='text-sm font-medium'>Email us</span>
          </a>
        </div>
      </CardContent>

      <BottomNav spaces={spaces} activeSpaceId='help' onNavigate={handleNavigate} />
    </Card>
  )
}

function ChatConversation({ data, goBack }: { data: ChatBubble05Data; goBack: () => void }) {
  const { agent, composer } = data.conversation
  const [messages, setMessages] = React.useState(data.conversation.messages)
  const [draft, setDraft] = React.useState('')
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const nextIdRef = React.useRef(1)

  React.useEffect(() => {
    const end = messagesEndRef.current

    if (!end) {
      return
    }

    requestAnimationFrame(() => {
      const viewport = end.closest('[data-slot="scroll-area-viewport"]')

      if (viewport instanceof HTMLElement) {
        viewport.scrollTop = viewport.scrollHeight
      }
    })
  }, [messages])

  const sendMessage = () => {
    const text = draft.trim()

    if (!text) {
      return
    }

    setMessages(prev => [
      ...prev,
      {
        id: `user-${nextIdRef.current++}`,
        sender: 'user',
        text,
        status: 'Sent'
      }
    ])
    setDraft('')
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className='flex h-full max-h-160 w-80 flex-col space-y-2.5'>
      <div className='flex shrink-0 items-center justify-between gap-2 border-b px-4 py-3.5'>
        <div className='flex min-w-0 items-center gap-1.5'>
          <Button variant='link' onClick={goBack} className='size-6 shrink-0 p-0!'>
            <IconPlaceholder
              lucide='ChevronLeftIcon'
              tabler='IconChevronLeft'
              hugeicons='ArrowLeft02Icon'
              phosphor='CaretLeftIcon'
              remixicon='RiArrowLeftSLine'
              className='size-6'
            />
            <span className='sr-only'>Back</span>
          </Button>
          <div className='flex items-center gap-1'>
            <Avatar className='size-7 rounded-full'>
              <AvatarImage src={agent.avatar} alt={agent.name} />
              <AvatarFallback className='rounded-full'>{agent.fallback}</AvatarFallback>
            </Avatar>
            <p className='truncate text-base font-medium'>{agent.name}</p>
          </div>
        </div>

        <div className='flex shrink-0 items-center gap-1.5'>
          <Button variant='link' size='icon-sm' className='size-4.5'>
            <IconPlaceholder
              lucide='Maximize2Icon'
              tabler='IconArrowsDiagonal'
              hugeicons='ArrowExpand01Icon'
              phosphor='ArrowsOutSimpleIcon'
              remixicon='RiExpandDiagonalLine'
              className='size-4.5'
            />
            <span className='sr-only'>Expand</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='link' size='icon-sm' className='size-4.5'>
                <IconPlaceholder
                  lucide='MoreVerticalIcon'
                  tabler='IconDotsVertical'
                  hugeicons='MoreVerticalIcon'
                  phosphor='DotsThreeVerticalIcon'
                  remixicon='RiMore2Line'
                  className='size-4.5'
                />
                <span className='sr-only'>More actions</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-auto'>
              <DropdownMenuItem>View contact</DropdownMenuItem>
              <DropdownMenuItem>Search conversation</DropdownMenuItem>
              <DropdownMenuItem>Mute notifications</DropdownMenuItem>
              <DropdownMenuItem>Delete chat</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <ScrollArea className='**:data-[slot="scroll-area-thumb"]:bg-border/60 min-h-0 flex-1 *:data-vertical:w-2 *:data-[slot="scroll-area-scrollbar"]:px-0'>
        <div className='space-y-7 px-6 py-5'>
          {messages.map((message, index) =>
            message.sender === 'assistant' ? (
              <div
                key={message.id}
                ref={index === messages.length - 1 ? messagesEndRef : undefined}
                className='flex items-start gap-1.5'
              >
                <Avatar className='size-10 shrink-0 rounded-full'>
                  <AvatarImage src={agent.assistantAvatar} alt='AI assistant' />
                  <AvatarFallback className='rounded-full'>{agent.assistantFallback}</AvatarFallback>
                </Avatar>
                <div className='bg-muted max-w-[calc(100%-2.25rem)] rounded-sm px-3 py-1.5 text-sm'>{message.text}</div>
              </div>
            ) : (
              <div
                key={message.id}
                ref={index === messages.length - 1 ? messagesEndRef : undefined}
                className='flex flex-col items-end gap-1'
              >
                <div className='bg-muted max-w-[calc(100%-2.25rem)] rounded-sm px-3 py-1.5 text-sm'>{message.text}</div>
                {message.status ? <p className='text-xs font-light'>{message.status}</p> : null}
              </div>
            )
          )}
        </div>
      </ScrollArea>

      <div className='shrink-0 px-4'>
        <InputGroup className='input-lg border px-3'>
          <InputGroupInput
            type='text'
            placeholder={composer.placeholder}
            className='border-0 bg-transparent px-0 shadow-none'
            value={draft}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <InputGroupAddon align='inline-end' className='p-0'>
            <div className='flex items-center gap-1.5'>
              <Button variant='link' className='text-muted-foreground hover:text-foreground size-4.5 p-0!'>
                <IconPlaceholder
                  lucide='SmileIcon'
                  tabler='IconMoodSmile'
                  hugeicons='SmileIcon'
                  phosphor='SmileyIcon'
                  remixicon='RiEmotionLine'
                  className='size-4.5'
                />
              </Button>
              <Button
                variant='link'
                className={cn(
                  'hover:text-foreground size-4.5 p-0!',
                  draft.trim() ? 'text-primary' : 'text-muted-foreground'
                )}
                onClick={sendMessage}
                aria-label='Send message'
              >
                <IconPlaceholder
                  lucide='SendIcon'
                  tabler='IconSend'
                  hugeicons='SentIcon'
                  phosphor='PaperPlaneTiltIcon'
                  remixicon='RiSendPlaneLine'
                  className='size-4.5'
                />
              </Button>
            </div>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className='text-muted-foreground shrink-0 px-4 py-2 text-center text-xs'>
        Powered by{' '}
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png'
          alt='Shadcn/Studio'
          className='inline-block size-4 rounded-[3.5px] dark:hidden'
        />{' '}
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png'
          alt='Shadcn/Studio'
          className='hidden size-4 rounded-[3.5px] dark:inline-block'
        />{' '}
        <a href='#' className='hover:text-primary'>
          Shadcn/Studio
        </a>
      </div>
    </div>
  )
}

const Chat = ({ data }: ChatProps) => {
  const pages: ChatPages = [
    {
      id: 'home',
      title: data.brand.name,
      icon: messengerTriggerIcon,
      hideHeader: true,
      render: ({ goToPage }) => <ChatHome data={data} goToPage={goToPage} />
    },
    {
      id: 'help',
      title: 'Help',
      icon: messengerTriggerIcon,
      hideHeader: true,
      render: ({ goToPage }) => <ChatHelp data={data} goToPage={goToPage} />
    },
    {
      id: 'chat',
      title: data.conversation.agent.name,
      icon: messengerTriggerIcon,
      hideHeader: true,
      render: ({ goBack }) => <ChatConversation data={data} goBack={goBack} />
    }
  ]

  return (
    <div className='mt-160 px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='mx-auto flex max-w-7xl justify-end px-4 sm:justify-center sm:px-8'>
        <ChatBubble
          pages={pages}
          initialPage='home'
          triggerLabel='Chat bubble'
          triggerClassName='rounded-full size-11'
        />
      </div>
    </div>
  )
}

export default Chat
