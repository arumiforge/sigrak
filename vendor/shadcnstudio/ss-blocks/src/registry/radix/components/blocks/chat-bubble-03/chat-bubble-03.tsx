'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ChatBubble, type ChatBubblePage } from '@/components/ui/chat-bubble'
import { InputGroup, InputGroupInput, InputGroupAddon } from '@/components/ui/input-group'
import { Card, CardContent } from '@/components/ui/card'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'

export type ChatBubble03Message = {
  id: string
  sender: 'assistant' | 'user'
  text: string
  status?: 'Sent' | 'Read' | 'Delivered'
  showSender?: boolean
}

export type ChatBubble03SuggestedReply = {
  id: string
  text: string
}

export type ChatBubble03Agent = {
  name: string
  role: string
  senderName: string
  avatar: string
  fallback: string
  online?: boolean
}

export type ChatBubble03Terms = {
  enabled: boolean
  prefix: string
  privacyPolicyLabel: string
  privacyPolicyUrl: string
}

export type ChatBubble03SocialLink = {
  name: string
  image: string
  invertOnDark?: boolean
}

export type ChatBubble03Data = {
  home: {
    social: {
      links: ChatBubble03SocialLink[]
    }
  }
  conversation: {
    agent: ChatBubble03Agent
    messages: ChatBubble03Message[]
    suggestedReplies: ChatBubble03SuggestedReply[]
    terms: ChatBubble03Terms
    composer: {
      placeholder: string
    }
  }
}

type ChatPageId = 'home' | 'chat'

type ChatPages = Array<ChatBubblePage<ChatPageId>>

type ChatProps = {
  data: ChatBubble03Data
}

function AssistantMessage({
  message,
  agent
}: {
  message: ChatBubble03Message
  agent: ChatBubble03Data['conversation']['agent']
}) {
  const showSender = message.showSender ?? true

  return (
    <div className='bg-muted w-full rounded-sm px-3 py-1.5 text-sm'>
      {showSender ? (
        <div className='mb-4 flex items-center gap-2.75'>
          <div className='relative shrink-0'>
            <Avatar className='after:border-primary/30 size-7 after:rounded-lg'>
              <AvatarImage src={agent.avatar} alt={agent.name} className='rounded-lg' />
              <AvatarFallback>{agent.fallback}</AvatarFallback>
            </Avatar>
            {agent.online ? (
              <span className='ring-primary-foreground bg-primary absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2' />
            ) : null}
          </div>
          <div>
            <p className='text-sm font-semibold'>{agent.senderName}</p>
            <p className='text-muted-foreground text-xs'>{agent.role}</p>
          </div>
        </div>
      ) : null}
      <p className='text-foreground'>{message.text}</p>
    </div>
  )
}

function ChatConversation({ data, goBack }: { data: ChatBubble03Data; goBack: () => void }) {
  const { agent, suggestedReplies, terms, composer } = data.conversation
  const [messages, setMessages] = React.useState(data.conversation.messages)
  const [availableSuggestions, setAvailableSuggestions] = React.useState(suggestedReplies)
  const [draft, setDraft] = React.useState('')
  const [showTermsBanner, setShowTermsBanner] = React.useState(terms.enabled)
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
  }, [messages, availableSuggestions])

  const sendMessage = (text: string) => {
    const trimmed = text.trim()

    if (!trimmed) {
      return
    }

    setMessages(prev => [
      ...prev,
      {
        id: `user-${nextIdRef.current++}`,
        sender: 'user',
        text: trimmed,
        status: 'Sent'
      }
    ])
    setDraft('')
  }

  const handleSuggestionClick = (reply: ChatBubble03SuggestedReply) => {
    sendMessage(reply.text)
    setAvailableSuggestions(prev => prev.filter(suggestion => suggestion.id !== reply.id))
  }

  const handleSend = () => {
    sendMessage(draft)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <div className='flex w-80 flex-col gap-2.5 overflow-hidden'>
      <div className='text-primary-foreground bg-primary/10 flex shrink-0 items-center justify-between gap-2 px-4 py-3.5'>
        <div className='flex min-w-0 items-center gap-3'>
          <div className='flex items-center gap-1.5'>
            <Button variant='link' size='icon-sm' onClick={goBack} className='text-primary shrink-0 p-0'>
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
            <div className='relative shrink-0'>
              <Avatar className='after:border-primary/30 size-9 after:rounded-lg'>
                <AvatarImage src={agent.avatar} alt={agent.name} className='rounded-lg' />
                <AvatarFallback>{agent.fallback}</AvatarFallback>
              </Avatar>
              {agent.online ? (
                <span className='ring-primary-foreground bg-primary absolute right-0 bottom-0 size-2.5 rounded-full ring-3' />
              ) : null}
            </div>
          </div>

          <div className='min-w-0'>
            <p className='text-primary truncate text-sm font-semibold'>{agent.name}</p>
            <p className='text-primary/80 text-xs'>{agent.role}</p>
          </div>
        </div>

        <div className='flex shrink-0 items-center gap-1.5'>
          <Button variant='link' size='icon-sm' className='text-primary size-4.5 p-0'>
            <IconPlaceholder
              lucide='Maximize2Icon'
              tabler='IconArrowsDiagonal'
              hugeicons='ArrowExpand01Icon'
              phosphor='ArrowsOutSimpleIcon'
              remixicon='RiExpandDiagonalLine'
              className='size-4'
            />
            <span className='sr-only'>Expand</span>
          </Button>
          <Button variant='link' size='icon-sm' className='text-primary size-4.5 p-0'>
            <IconPlaceholder
              lucide='InfoIcon'
              tabler='IconInfoCircle'
              hugeicons='InformationCircleIcon'
              phosphor='InfoIcon'
              remixicon='RiInformationLine'
              className='size-4'
            />
            <span className='sr-only'>Info</span>
          </Button>
        </div>
      </div>

      <ScrollArea className='**:data-[slot="scroll-area-thumb"]:bg-border/60 h-100 min-h-0 *:data-vertical:w-2 *:data-[slot="scroll-area-scrollbar"]:px-0'>
        <div className='flex h-100 flex-col justify-between gap-3 p-4'>
          {messages.map((message, index) =>
            message.sender === 'assistant' ? (
              <AssistantMessage key={message.id} message={message} agent={agent} />
            ) : (
              <div
                key={message.id}
                ref={index === messages.length - 1 && availableSuggestions.length === 0 ? messagesEndRef : undefined}
                className='flex flex-col items-end gap-1'
              >
                <div className='bg-primary/10 rounded-sm px-3 py-1.5 text-xs font-medium'>{message.text}</div>
                {message.status ? <p className='text-muted-foreground text-xs font-light'>{message.status}</p> : null}
              </div>
            )
          )}

          {availableSuggestions.length > 0 ? (
            <div ref={messagesEndRef} className='flex flex-wrap justify-end gap-2'>
              {availableSuggestions.map(reply => (
                <button
                  key={reply.id}
                  type='button'
                  onClick={() => handleSuggestionClick(reply)}
                  className='bg-primary/10 hover:bg-primary/15 rounded-full px-1.5 py-0.5 text-left text-xs font-medium transition-colors'
                >
                  {reply.text}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </ScrollArea>

      <div className='shrink-0 px-4'>
        {showTermsBanner && terms.enabled ? (
          <div className='bg-muted/60 -mb-4 flex items-center justify-between gap-2 rounded-t-md border px-2 pt-1.5 pb-6'>
            <p className='text-muted-foreground text-xs leading-snug'>
              {terms.prefix}{' '}
              <a href={terms.privacyPolicyUrl} className='text-foreground underline underline-offset-2'>
                {terms.privacyPolicyLabel}
              </a>
            </p>
            <Button
              variant='ghost'
              size='icon-sm'
              className='text-muted-foreground size-6 shrink-0'
              onClick={() => setShowTermsBanner(false)}
            >
              <IconPlaceholder
                lucide='XIcon'
                tabler='IconX'
                hugeicons='Cancel01Icon'
                phosphor='XIcon'
                remixicon='RiCloseLine'
                className='size-3.5'
              />
              <span className='sr-only'>Dismiss</span>
            </Button>
          </div>
        ) : null}

        <InputGroup className='bg-card dark:bg-card input-lg ring-border z-2 border-0 px-3 ring'>
          <InputGroupInput
            type='text'
            placeholder={composer.placeholder}
            className='input-lg border-0 bg-transparent px-0 shadow-none'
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
                  className='size-5'
                />
              </Button>
              <Button
                variant='link'
                className={cn(
                  'hover:text-foreground text-muted-foreground size-4.5 p-0!',
                  draft.trim() ? 'text-primary' : 'text-muted-foreground'
                )}
                onClick={handleSend}
              >
                <IconPlaceholder
                  lucide='SendIcon'
                  tabler='IconSend'
                  hugeicons='SentIcon'
                  phosphor='PaperPlaneTiltIcon'
                  remixicon='RiSendPlaneLine'
                  className='size-5'
                />
              </Button>
            </div>
          </InputGroupAddon>
        </InputGroup>
      </div>

      <div className='text-muted-foreground shrink-0 px-4 py-1.5 text-center text-xs'>
        Powered by{' '}
        <a href='#' className='text-foreground font-medium'>
          Shadcn/Studio
        </a>
      </div>
    </div>
  )
}

const Chat = ({ data }: ChatProps) => {
  const { home, conversation } = data

  const pages: ChatPages = [
    {
      id: 'home',
      title: 'Assistant Chat',
      icon: (
        <IconPlaceholder
          lucide='MessageCircleMoreIcon'
          tabler='IconMessageDots'
          hugeicons='BubbleChatIcon'
          phosphor='ChatCircleDotsIcon'
          remixicon='RiMessage2Line'
          className='size-6'
        />
      ),
      hideHeader: true,
      render: ({ goToPage }) => (
        <div className='flex h-full max-h-152 w-80 flex-col overflow-hidden'>
          <ScrollArea className='**:data-[slot="scroll-area-thumb"]:bg-border/60 min-h-0 flex-1 *:data-vertical:w-2 *:data-[slot="scroll-area-scrollbar"]:px-0'>
            <div className='bg-primary/10 h-50 px-3.75 py-4'>
              <div className='mb-4 flex items-center justify-between'>
                <img
                  src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png'
                  alt='Shadcn/Studio'
                  className='size-8 rounded-md'
                />
                <IconPlaceholder
                  lucide='BellIcon'
                  tabler='IconBell'
                  hugeicons='Notification01Icon'
                  phosphor='BellIcon'
                  remixicon='RiNotificationLine'
                  className='size-5 cursor-pointer'
                />
              </div>

              <div className='space-y-1'>
                <p className='text-2xl font-semibold'>Hi there! 👋</p>
                <p className='text-muted-foreground text-sm font-medium'>
                  AI chat powered by our team how can we help you?
                </p>
              </div>
            </div>

            <div className='space-y-4 px-4 pb-4'>
              <Card className='-mt-10.5 shadow-none'>
                <CardContent className='flex flex-col items-center gap-6'>
                  <div className='flex items-start gap-2'>
                    <Avatar className='size-8'>
                      <AvatarImage
                        src='https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png'
                        alt='Shadcn/Studio'
                      />
                      <AvatarFallback>SA</AvatarFallback>
                    </Avatar>
                    <div className='space-y-0.5'>
                      <p className='text-base font-medium'>Chat with Shadcn/Studio</p>
                      <p className='text-muted-foreground text-xs'>
                        Have questions? Shadcn/Studio is here to assist you
                      </p>
                    </div>
                  </div>

                  <Button className='w-full' size='lg' onClick={() => goToPage('chat')}>
                    Start a new chat
                  </Button>
                </CardContent>
              </Card>

              <Card>
                <CardContent className='space-y-2'>
                  <div className='space-y-0.5'>
                    <p className='text-base font-medium'>You can Follow us</p>
                    <p className='text-muted-foreground text-xs'>Stay connected follow us today.</p>
                  </div>

                  <div className='flex items-center justify-start gap-2.25'>
                    {home.social.links.map(social => (
                      <a
                        key={social.name}
                        href='#'
                        aria-label={social.name}
                        className='bg-background hover:bg-muted flex size-8 items-center justify-center rounded-full border transition-colors'
                      >
                        <img
                          src={social.image}
                          alt={social.name}
                          className={cn('size-5', social.invertOnDark && 'dark:invert')}
                        />
                      </a>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </ScrollArea>

          <div className='space-y-4 px-4'>
            <div className='grid grid-cols-2 rounded-sm border py-2'>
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
              <button
                type='button'
                className='text-muted-foreground hover:text-foreground flex flex-col items-center gap-1.5 transition-colors'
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
              </button>
            </div>

            <div className='text-muted-foreground shrink-0 px-4 py-1.5 text-center text-xs'>
              Powered by{' '}
              <a href='#' className='text-foreground font-medium'>
                Shadcn/Studio
              </a>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'chat',
      title: conversation.agent.name,
      icon: (
        <IconPlaceholder
          lucide='XIcon'
          tabler='IconX'
          hugeicons='Cancel01Icon'
          phosphor='XIcon'
          remixicon='RiCloseLine'
          className='size-6'
        />
      ),
      hideHeader: true,
      render: ({ goBack }) => <ChatConversation data={data} goBack={goBack} />
    }
  ]

  return (
    <div className='mt-150 px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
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
