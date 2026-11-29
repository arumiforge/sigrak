'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { Button } from '@/components/ui/button'
import { ChatBubble, type ChatBubblePage } from '@/components/ui/chat-bubble'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'

import { cn } from '@/lib/utils'

export type ChatBubble04Message = {
  id: string
  sender: 'assistant' | 'user'
  text: string
  status?: 'Sent' | 'Read' | 'Delivered'
}

export type ChatBubble04Feature = {
  id: string
  title: string
  description: string
  icon: React.ReactNode
}

export type ChatBubble04Agent = {
  name: string
  avatar: string
  fallback: string
  assistantAvatar: string
  assistantFallback: string
}

export type ChatBubble04Data = {
  home: {
    defaultFeatureId?: string
    features: ChatBubble04Feature[]
  }
  conversation: {
    agent: ChatBubble04Agent
    messages: ChatBubble04Message[]
    composer: {
      placeholder: string
    }
  }
}

type ChatPageId = 'onboarding' | 'home' | 'chat'

type ChatPages = Array<ChatBubblePage<ChatPageId>>

type ChatProps = {
  data: ChatBubble04Data
}

const robotTriggerIcon = (
  <IconPlaceholder
    lucide='BotIcon'
    tabler='IconRobot'
    hugeicons='BotIcon'
    phosphor='RobotIcon'
    remixicon='RiRobot2Line'
    className='size-6'
  />
)

function ChatOnboarding({ goToPage }: { goToPage: (page: ChatPageId) => void }) {
  return (
    <Card className='from-primary to-primary/45 text-primary-foreground h-145 w-80 overflow-hidden rounded-none bg-linear-to-br shadow-none ring-0'>
      <CardContent className='flex h-full flex-col justify-between'>
        <div className='space-y-1.5'>
          <p className='text-3xl font-semibold'>Your always-on AI companion.</p>
          <p className='text-sm font-medium'>
            Get quick answers, smart ideas, and instant support whenever you need it.
          </p>
        </div>
        <img
          src='https://cdn.shadcnstudio.com/ss-assets/blocks/marketing/chat-bubble/image-02.png'
          alt='AI assistant'
          className='mx-auto w-full max-w-57.5 object-contain'
        />
        <Button variant='secondary' size='lg' className='self-start px-4' onClick={() => goToPage('home')}>
          Next
          <IconPlaceholder
            lucide='ChevronsRightIcon'
            tabler='IconChevronsRight'
            hugeicons='ArrowRightDoubleIcon'
            phosphor='CaretDoubleRightIcon'
            remixicon='RiArrowRightDoubleLine'
          />
        </Button>
      </CardContent>
    </Card>
  )
}

function ChatHome({ data, goToPage }: { data: ChatBubble04Data['home']; goToPage: (page: ChatPageId) => void }) {
  const defaultFeatureId = data.defaultFeatureId ?? data.features[0]?.id ?? ''
  const [selectedFeatureId, setSelectedFeatureId] = React.useState(defaultFeatureId)

  return (
    <Card className='h-full max-h-165 w-80 overflow-y-auto rounded-none py-0 shadow-sm'>
      <CardHeader className='mb-5 flex items-center justify-between border-b py-3!'>
        <div className='flex items-center gap-2'>
          <img
            src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png'
            alt='Shadcn/Studio'
            className='size-8 rounded-md border'
          />
          <p className='text-sm'>Powered by Shadcn/Studio</p>
        </div>
        <IconPlaceholder
          lucide='BellIcon'
          tabler='IconBell'
          hugeicons='Notification01Icon'
          phosphor='BellIcon'
          remixicon='RiNotificationLine'
          className='size-5 cursor-pointer'
        />
      </CardHeader>

      <CardContent>
        <div className='mb-3 space-y-1'>
          <p className='text-2xl font-semibold'>Hi there! 👋</p>
          <p className='text-muted-foreground text-sm'>AI chat powered by our team how can we help you?</p>
        </div>

        <Button className='text-sm' onClick={() => goToPage('chat')}>
          Start a new chat
        </Button>
      </CardContent>

      <CardContent>
        <RadioGroup className='grid grid-cols-2 gap-2' value={selectedFeatureId} onValueChange={setSelectedFeatureId}>
          {data.features.map(feature => (
            <label
              key={feature.id}
              htmlFor={`feature-${feature.id}`}
              className='ring-input has-data-checked:ring-foreground relative flex cursor-pointer flex-col gap-2 rounded-xl p-2.5 shadow-none ring transition-colors outline-none'
            >
              <RadioGroupItem
                id={`feature-${feature.id}`}
                value={feature.id}
                className='sr-only absolute inset-0'
                aria-label={feature.title}
              />
              <div className='bg-muted flex size-7 items-center justify-center rounded-sm'>{feature.icon}</div>
              <div className='space-y-1'>
                <p className='text-sm font-medium'>{feature.title}</p>
                <p className='text-muted-foreground text-xs'>{feature.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </CardContent>

      <CardContent className='grid grid-cols-2 border-t py-2'>
        <div className='flex flex-col items-center gap-1.5'>
          <IconPlaceholder
            lucide='HomeIcon'
            tabler='IconHome'
            hugeicons='Home03Icon'
            phosphor='HouseIcon'
            remixicon='RiHome4Line'
            className='size-6'
          />
          <p className='text-sm font-medium'>Home</p>
        </div>
        <Button
          variant='link'
          className='text-muted-foreground hover:text-foreground flex h-auto flex-col items-center gap-1.5 p-0! no-underline transition-colors'
          onClick={() => goToPage('chat')}
        >
          <IconPlaceholder
            lucide='MessageCircleMoreIcon'
            tabler='IconMessageDots'
            hugeicons='BubbleChatIcon'
            phosphor='ChatCircleDotsIcon'
            remixicon='RiMessage2Line'
            className='size-6'
          />
          <p className='text-sm font-medium'>Chat</p>
        </Button>
      </CardContent>
    </Card>
  )
}

function ChatConversation({ data, goBack }: { data: ChatBubble04Data; goBack: () => void }) {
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
                  'hover:text-foreground text-muted-foreground size-4.5 p-0!',
                  draft.trim() ? 'text-primary' : 'text-muted-foreground'
                )}
                onClick={sendMessage}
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
      id: 'onboarding',
      title: 'AI Companion',
      icon: robotTriggerIcon,
      hideHeader: true,
      render: ({ goToPage }) => <ChatOnboarding goToPage={goToPage} />
    },
    {
      id: 'home',
      title: 'Assistant Chat',
      icon: robotTriggerIcon,
      hideHeader: true,
      render: ({ goToPage }) => <ChatHome data={data.home} goToPage={goToPage} />
    },
    {
      id: 'chat',
      title: data.conversation.agent.name,
      icon: robotTriggerIcon,
      hideHeader: true,
      render: ({ goBack }) => <ChatConversation data={data} goBack={goBack} />
    }
  ]

  return (
    <div className='mt-150 px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='mx-auto flex max-w-7xl justify-end px-4 sm:justify-center sm:px-8'>
        <ChatBubble
          pages={pages}
          initialPage='onboarding'
          triggerLabel='Chat bubble'
          triggerClassName='rounded-full size-11'
        />
      </div>
    </div>
  )
}

export default Chat
