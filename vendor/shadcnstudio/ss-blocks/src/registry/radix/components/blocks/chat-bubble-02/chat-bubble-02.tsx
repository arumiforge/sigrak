'use client'

import * as React from 'react'

import { IconPlaceholder } from '@/registry/icons/icon-placeholder'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { ChatBubble, type ChatBubblePage } from '@/components/ui/chat-bubble'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { InputGroup, InputGroupAddon, InputGroupTextarea, InputGroupInput } from '@/components/ui/input-group'
import { Card, CardContent } from '@/components/ui/card'

import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from '@/components/ui/avatar'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu'

type ChatPageId = 'help' | 'chat' | 'knowledge-base'

type ChatPages = Array<ChatBubblePage<ChatPageId>>

type FAQs = {
  question: string
  answer: string
}[]

type AvatarItem = {
  src: string
  darkSrc?: string
  fallback: string
  name: string
}

function ThemeAvatarImage({ src, darkSrc, alt }: { src: string; darkSrc?: string; alt: string }) {
  if (darkSrc) {
    return (
      <>
        <AvatarImage src={src} alt={alt} className='dark:hidden' />
        <AvatarImage src={darkSrc} alt={alt} className='hidden dark:block' />
      </>
    )
  }

  return <AvatarImage src={src} alt={alt} />
}

const avatars: AvatarItem[] = [
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-3.png',
    fallback: 'OS',
    name: 'Olivia Sparks'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-6.png',
    fallback: 'HL',
    name: 'Howard Lloyd'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-5.png',
    fallback: 'HR',
    name: 'Hallie Richards'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/avatar/avatar-16.png',
    fallback: 'JW',
    name: 'Jenny Wilson'
  },
  {
    src: 'https://cdn.shadcnstudio.com/ss-assets/logo/logo-square.png',
    darkSrc: 'https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png',
    fallback: 'SS',
    name: 'Shadcn/Studio'
  }
]

type ChatView = 'chat' | 'bots'

const navItems: Array<{
  name: string
  value: ChatView | 'search'
  icon: React.ReactNode
}> = [
  {
    name: 'Chat',
    value: 'chat',
    icon: (
      <IconPlaceholder
        lucide='MessageSquareMoreIcon'
        tabler='IconMessageDots'
        hugeicons='ChatIcon'
        phosphor='ChatDotsIcon'
        remixicon='RiMessage2Line'
        className='size-4'
      />
    )
  },
  {
    name: 'Bots',
    value: 'bots',
    icon: (
      <IconPlaceholder
        lucide='BotIcon'
        tabler='IconBotId'
        hugeicons='BotIcon'
        phosphor='RobotIcon'
        remixicon='RiRobot2Line'
        className='size-4'
      />
    )
  },
  {
    name: 'Search',
    value: 'search',
    icon: (
      <IconPlaceholder
        lucide='SearchIcon'
        tabler='IconSearch'
        hugeicons='SearchIcon'
        phosphor='MagnifyingGlassIcon'
        remixicon='RiSearchLine'
        className='size-4'
      />
    )
  }
]

const bots = [
  {
    name: 'GPT-4o',
    role: 'OpenAI · Fast multimodal model for chat, code, and images',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-93.png',
    fallback: '4o'
  },
  {
    name: 'Claude 3.5 Sonnet',
    role: 'Anthropic · Nuanced writing, analysis, and long documents',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-92.png',
    fallback: 'C3'
  },
  {
    name: 'Gemini 2.0 Flash',
    role: 'Google · Quick answers with vision and file understanding',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-90.png',
    fallback: 'G2'
  },
  {
    name: 'DeepSeek R1',
    role: 'DeepSeek · Strong reasoning for math, logic, and debugging',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-99.png',
    fallback: 'DS'
  },
  {
    name: 'Perplexity Sonar',
    role: 'Perplexity · Research answers with live web citations',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-98.png',
    fallback: 'Px'
  },
  {
    name: 'Grok 2',
    role: 'xAI · Conversational model tuned for real-time topics',
    avatar: 'https://cdn.shadcnstudio.com/ss-assets/blocks/bento-grid/image-91.png',
    fallback: 'Gk'
  }
]

const initialChatMessages = [
  { id: 1, sender: 'assistant' as const, text: 'How can we help you ?' },
  { id: 2, sender: 'assistant' as const, text: 'What is your email address?' },
  { id: 3, sender: 'user' as const, text: 'Hello' }
]

type ChatMessage = (typeof initialChatMessages)[number]

function ChatPanelView({ goBack }: { goBack: () => void }) {
  const [messages, setMessages] = React.useState<ChatMessage[]>(initialChatMessages)
  const [draft, setDraft] = React.useState('')
  const messagesEndRef = React.useRef<HTMLDivElement>(null)

  const nextIdRef = React.useRef(initialChatMessages.reduce((max, message) => Math.max(max, message.id), 0) + 1)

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
        id: nextIdRef.current++,
        sender: 'user',
        text
      }
    ])
    setDraft('')
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      sendMessage()
    }
  }

  return (
    <div
      role='tabpanel'
      id='chat-panel'
      aria-labelledby='chat-tab'
      className='bg-background flex min-h-0 flex-1 flex-col'
    >
      <ScrollArea className='**:data-[slot="scroll-area-thumb"]:bg-border/60 min-h-0 flex-1 *:data-vertical:w-2 *:data-[slot="scroll-area-scrollbar"]:px-0'>
        <div className='space-y-4 p-4 pb-6'>
          <div className='flex items-center gap-2'>
            <Button
              variant='ghost'
              size='icon-sm'
              onClick={goBack}
              className='text-muted-foreground size-4 shrink-0 p-0!'
            >
              <IconPlaceholder
                lucide='ChevronLeftIcon'
                tabler='IconChevronLeft'
                hugeicons='ArrowLeft01Icon'
                phosphor='CaretLeftIcon'
                remixicon='RiArrowLeftSLine'
                className='size-4'
              />
              <span className='sr-only'>Back</span>
            </Button>
            <p className='text-muted-foreground mx-auto text-xs'>Saturday, 8 November</p>
          </div>
          {messages.map((message, index) =>
            message.sender === 'assistant' ? (
              <div
                key={message.id}
                ref={index === messages.length - 1 ? messagesEndRef : undefined}
                className='space-y-2'
              >
                <div className='flex items-start gap-2'>
                  <Avatar className='flex size-7 items-center justify-center'>
                    <AvatarImage
                      src='https://cdn.shadcnstudio.com/ss-assets/logo/logo-square-dark.png'
                      alt='Shadcn/Studio'
                      className='size-6'
                    />
                    <AvatarFallback>SS</AvatarFallback>
                  </Avatar>
                  <div className='flex flex-col gap-1.5'>
                    <p className='text-muted-foreground mt-1 text-sm font-medium'>Shadcn/Studio</p>
                    <div className='bg-muted w-fit rounded-md rounded-tl-none px-3 py-1.5 text-base'>
                      {message.text}
                    </div>
                    {message.id === 2 ? (
                      <InputGroup className='input-lg'>
                        <InputGroupInput
                          id='username'
                          type='email'
                          placeholder='Enter your email...'
                          className='input-lg'
                        />
                        <InputGroupAddon align='inline-end' className='mr-0 pr-1.5'>
                          <Button size='icon-sm' className='size-7 shrink-0 rounded-md'>
                            <IconPlaceholder
                              lucide='ChevronRightIcon'
                              tabler='IconChevronRight'
                              hugeicons='ArrowRight01Icon'
                              phosphor='CaretRightIcon'
                              remixicon='RiArrowRightSLine'
                              className='size-4'
                            />
                            <span className='sr-only'>Submit email</span>
                          </Button>
                        </InputGroupAddon>
                      </InputGroup>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <div
                key={message.id}
                ref={index === messages.length - 1 ? messagesEndRef : undefined}
                className='flex justify-end'
              >
                <div className='bg-muted max-w-[85%] rounded-md rounded-tr-none px-2 py-1.5 text-base'>
                  {message.text}
                </div>
              </div>
            )
          )}
        </div>
      </ScrollArea>

      <div className='shrink-0 px-4'>
        <InputGroup className='h-auto flex-col items-stretch gap-6.25 border p-2'>
          <InputGroupTextarea
            placeholder='Send Message ...'
            rows={2}
            className='min-h-5 resize-none border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0'
            value={draft}
            onChange={event => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <InputGroupAddon align='block-end' className='w-full justify-between p-0'>
            <div className='flex items-center gap-1'>
              <Button variant='link' className='text-muted-foreground hover:text-foreground size-5 p-0!'>
                <IconPlaceholder
                  lucide='PaperclipIcon'
                  tabler='IconPaperclip'
                  hugeicons='Attachment01Icon'
                  phosphor='PaperclipIcon'
                  remixicon='RiAttachmentLine'
                  className='size-5'
                />
              </Button>
              <Button variant='link' className='text-muted-foreground hover:text-foreground size-5 p-0!'>
                <IconPlaceholder
                  lucide='SmileIcon'
                  tabler='IconMoodSmile'
                  hugeicons='SmileIcon'
                  phosphor='SmileyIcon'
                  remixicon='RiEmotionLine'
                  className='size-5'
                />
              </Button>
            </div>
            <Button size='icon-sm' className='size-7 rounded-md' onClick={sendMessage}>
              <IconPlaceholder
                lucide='ArrowUpIcon'
                tabler='IconArrowUp'
                hugeicons='ArrowUp01Icon'
                phosphor='ArrowUpIcon'
                remixicon='RiArrowUpLine'
                className='size-4'
              />
              <span className='sr-only'>Send message</span>
            </Button>
          </InputGroupAddon>
        </InputGroup>
      </div>
    </div>
  )
}

function ChatWidgetTabs({ goToPage, goBack }: { goToPage: (page: ChatPageId) => void; goBack: () => void }) {
  const [activeView, setActiveView] = React.useState<ChatView>('chat')

  const handleNavClick = (value: ChatView | 'search') => {
    if (value === 'search') {
      goToPage('knowledge-base')

      return
    }

    setActiveView(value)
  }

  return (
    <div className='flex h-full max-h-180 w-80 flex-col overflow-hidden'>
      <div className='flex min-h-0 flex-1 flex-col'>
        <div className='from-primary to-primary/60 shrink-0 bg-linear-to-br from-[1.33%] to-100%'>
          <div className='flex flex-col items-center gap-6 p-4 pb-2.5'>
            <div className='flex flex-col items-center gap-2.5 pt-4'>
              <div className='text-primary-foreground space-y-0.5 text-center'>
                <p className='text-lg font-semibold'>Got questions? Let us help.</p>
                <p className='text-xs'>Typically replies under an hour.</p>
              </div>

              <AvatarGroup className='**:data-[slot=avatar]:ring-background -space-x-3 **:data-[slot=avatar]:ring-2'>
                {avatars.map((avatar, index) => (
                  <Tooltip key={index}>
                    <TooltipTrigger asChild>
                      <span className='inline-flex'>
                        <Avatar className='transition-all duration-300 ease-in-out after:border-none hover:z-1 hover:-translate-y-1 hover:shadow-md'>
                          <ThemeAvatarImage src={avatar.src} darkSrc={avatar.darkSrc} alt={avatar.name} />
                          <AvatarFallback>{avatar.fallback}</AvatarFallback>
                        </Avatar>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>{avatar.name}</TooltipContent>
                  </Tooltip>
                ))}
              </AvatarGroup>
            </div>

            <div
              role='tablist'
              aria-label='Chat widget navigation'
              className='bg-muted flex h-7.5 w-full justify-between rounded-lg p-0.75'
            >
              {navItems.map(item => {
                const isActive = item.value !== 'search' && activeView === item.value

                return (
                  <button
                    key={item.value}
                    type='button'
                    role='tab'
                    aria-selected={isActive}
                    {...(item.value !== 'search' && { 'aria-controls': `${item.value}-panel` })}
                    id={`${item.value}-tab`}
                    onClick={() => handleNavClick(item.value)}
                    className={cn(
                      'inline-flex h-full flex-1 items-center justify-center gap-1 rounded-lg border-none text-sm font-medium transition-all',
                      isActive ? 'text-foreground bg-card shadow-sm' : 'text-muted-foreground'
                    )}
                  >
                    {item.icon}
                    {item.name}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {activeView === 'chat' ? (
          <ChatPanelView goBack={goBack} />
        ) : (
          <div role='tabpanel' id='bots-panel' aria-labelledby='bots-tab' className='bg-background min-h-0 flex-1'>
            <ScrollArea className='h-full max-h-108.5'>
              <div className='space-y-1 p-4 pb-0'>
                <p className='text-muted-foreground px-2 pb-1 text-sm'>Choose a model to start chatting</p>
                {bots.map(bot => (
                  <Button
                    key={bot.name}
                    variant='link'
                    className='hover:bg-muted flex h-auto w-full items-start gap-2! rounded-lg px-2! py-2.5! text-left no-underline transition-colors'
                    onClick={() => setActiveView('chat')}
                  >
                    <Avatar className='size-8 rounded-md bg-white p-1.5 after:border-none'>
                      <AvatarImage src={bot.avatar} alt={bot.name} className='object-contain' />
                      <AvatarFallback className='rounded-md text-base'>{bot.fallback}</AvatarFallback>
                    </Avatar>
                    <div className='min-w-0 flex-1'>
                      <p className='truncate text-sm font-medium'>{bot.name}</p>
                      <p className='text-muted-foreground line-clamp-2 text-xs leading-relaxed text-wrap'>{bot.role}</p>
                    </div>
                    <IconPlaceholder
                      lucide='ChevronRightIcon'
                      tabler='IconChevronRight'
                      hugeicons='ArrowRight01Icon'
                      phosphor='CaretRightIcon'
                      remixicon='RiArrowRightSLine'
                      className='text-muted-foreground mt-2 size-4 shrink-0'
                    />
                  </Button>
                ))}
              </div>
            </ScrollArea>
          </div>
        )}
      </div>

      <div className='text-muted-foreground bg-background shrink-0 px-4 py-1.5 text-center text-xs'>
        Powered by{' '}
        <a href='#' className='text-foreground font-medium'>
          Shadcn/Studio
        </a>
      </div>
    </div>
  )
}

const Chat = ({ faqItems }: { faqItems: FAQs }) => {
  const pages: ChatPages = [
    {
      id: 'help',
      title: 'Help & Support',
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
        <Card className='relative gap-6 shadow-none ring-0'>
          <CardContent className='space-y-2'>
            <div>
              <p className='mb-0.5 text-lg font-semibold'>Got questions? Let us help.</p>
              <p className='text-muted-foreground text-xs'>Team shadcn/studio is online</p>
            </div>

            <AvatarGroup className='**:data-[slot=avatar]:ring-background -space-x-5 **:data-[slot=avatar]:ring-2'>
              {avatars.map((avatar, index) => (
                <Tooltip key={index}>
                  <TooltipTrigger asChild>
                    <span className='inline-flex'>
                      <Avatar className='transition-all duration-300 ease-in-out hover:z-1 hover:-translate-y-1 hover:shadow-md md:size-12'>
                        <ThemeAvatarImage src={avatar.src} darkSrc={avatar.darkSrc} alt={avatar.name} />
                        <AvatarFallback>{avatar.fallback}</AvatarFallback>
                      </Avatar>
                    </span>
                  </TooltipTrigger>
                  <TooltipContent>{avatar.name}</TooltipContent>
                </Tooltip>
              ))}
            </AvatarGroup>
          </CardContent>

          <CardContent className='flex flex-col gap-2'>
            <Button size='lg' className='border-primary' onClick={() => goToPage('chat')}>
              <IconPlaceholder
                lucide='MessageCircleMoreIcon'
                tabler='IconMessageDots'
                hugeicons='BubbleChatIcon'
                phosphor='ChatCircleDotsIcon'
                remixicon='RiMessage2Line'
                className='size-4'
              />
              Chat with Team
            </Button>
            <Button size='lg' variant='outline' onClick={() => goToPage('knowledge-base')}>
              <IconPlaceholder
                lucide='GlobeIcon'
                tabler='IconWorld'
                hugeicons='Globe02Icon'
                phosphor='GlobeIcon'
                remixicon='RiGlobalLine'
                className='size-4'
              />
              Knowledge Base
            </Button>
          </CardContent>
        </Card>
      )
    },
    {
      id: 'chat',
      title: 'Assistant Chat',
      icon: (
        <IconPlaceholder
          lucide='ChevronUpIcon'
          tabler='IconChevronUp'
          hugeicons='ArrowUp01Icon'
          phosphor='CaretUpIcon'
          remixicon='RiArrowUpSLine'
          className='size-6'
        />
      ),
      hideHeader: true,
      render: ({ goToPage, goBack }) => <ChatWidgetTabs goToPage={goToPage} goBack={goBack} />
    },
    {
      id: 'knowledge-base',
      title: 'Knowledge Base',
      icon: (
        <IconPlaceholder
          lucide='BookOpenIcon'
          tabler='IconBook'
          hugeicons='BookOpen01Icon'
          phosphor='BookOpenIcon'
          remixicon='RiBookOpenLine'
          className='size-6'
        />
      ),
      hideHeader: true,
      render: ({ goBack }) => (
        <div className='flex h-full max-h-150 w-80 flex-col gap-2.5 overflow-hidden'>
          <div className='text-primary-foreground bg-primary flex items-center justify-between px-4 py-3.5'>
            <div className='flex items-center gap-2'>
              <Button variant='link' size='icon-sm' onClick={goBack} className='text-primary-foreground size-6 p-0'>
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
              <p className='text-base font-medium'>Knowledge Base</p>
            </div>
            <div className='flex items-center gap-1.5'>
              <Button variant='link' size='icon-sm' className='text-primary-foreground size-4.5 p-0'>
                <IconPlaceholder
                  lucide='Maximize2Icon'
                  tabler='IconArrowsDiagonal'
                  hugeicons='ArrowExpand01Icon'
                  phosphor='FolderPlus'
                  remixicon='RiExpandDiagonal2Line'
                  className='size-4.5'
                />
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant='link' size='icon-sm' className='text-primary-foreground size-4.5 p-0'>
                    <IconPlaceholder
                      lucide='MoreVerticalIcon'
                      tabler='IconDots'
                      hugeicons='MoreVertical'
                      phosphor='DotsThreeVertical'
                      remixicon='RiMoreLine'
                      className='size-4.5'
                    />
                    <span className='sr-only'>More actions</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align='end' className='w-auto'>
                  <DropdownMenuItem>Contact support</DropdownMenuItem>
                  <DropdownMenuItem>Browse all articles</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>Share help center</DropdownMenuItem>
                  <DropdownMenuItem>Open in new tab</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          <ScrollArea className='min-h-0 flex-1 px-4'>
            <div className='pt-4 pb-3'>
              <Input type='text' placeholder='Search for answers' className='mb-5.25' />
              <p className='mb-2.5 text-lg font-semibold'>Frequently Asked Questions</p>
              <Accordion type='single' collapsible className='w-full'>
                {faqItems.map((item, index) => (
                  <AccordionItem key={index} value={`item-${index + 1}`}>
                    <AccordionTrigger className='items-center text-sm'>{item.question}</AccordionTrigger>
                    <AccordionContent className='text-muted-foreground'>{item.answer}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
            <div className='bg-muted flex items-start justify-between gap-6 rounded-md border p-2 px-4'>
              <div>
                <p className='mb-0.5 text-sm font-medium'>Chat with Shadcn/studio</p>
                <p className='text-muted-foreground text-xs'>Have questions? Shadcn/studio is here to assist you</p>
              </div>
              <Button size='icon-sm' className='size-7 rounded-md'>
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
          </ScrollArea>

          <div className='text-muted-foreground bg-card shrink-0 px-4 py-1.5 text-center text-xs'>
            Powered by{' '}
            <a href='#' className='text-foreground font-medium'>
              Shadcn/Studio
            </a>
          </div>
        </div>
      )
    }
  ]

  return (
    <div className='mt-180 px-4 py-8 sm:px-6 sm:py-16 lg:px-8 lg:py-24'>
      <div className='mx-auto flex max-w-7xl justify-end px-4 sm:justify-center sm:px-8'>
        <ChatBubble
          pages={pages}
          initialPage='help'
          triggerLabel='Chat bubble'
          triggerClassName='rounded-full size-11'
        />
      </div>
    </div>
  )
}

export default Chat
